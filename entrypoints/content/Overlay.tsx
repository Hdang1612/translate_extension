import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { browser } from 'wxt/browser';
import type {
  TranslateMessage,
  TranslateResponse,
  TranslateSelectionMessage,
} from '../../utils/messages';
import { LANGUAGES } from '../../utils/settings';
import { speak, stopSpeaking } from '../../utils/speech';
import { useSettings } from '../../utils/useSettings';
import { placeNear, type Point } from './position';
import { SpeakButton } from './SpeakButton';

const PANEL = { width: 320, height: 260 };
const TRIGGER = { width: 32, height: 32 };

/** Đoạn đang bôi đen và vị trí của nó trên màn hình. */
function readSelection() {
  const selection = window.getSelection();
  const text = selection?.toString().trim();
  if (!selection || !text || selection.rangeCount === 0) return null;
  return { text, rect: selection.getRangeAt(0).getBoundingClientRect() };
}

// Ba trạng thái: chưa có gì (null) → nút nhỏ (trigger) → khung dịch (panel)
type View =
  | { kind: 'trigger'; text: string; rect: DOMRect }
  | { kind: 'panel'; text: string; position: Point; response: TranslateResponse | null };

export function Overlay({ host }: { host: HTMLElement }) {
  const [settings] = useSettings();
  const [view, setView] = useState<View | null>(null);
  const [copyLabel, setCopyLabel] = useState('Copy');
  const [speaking, setSpeaking] = useState<'source' | 'result' | null>(null);
  const [speechError, setSpeechError] = useState('');
  const requestId = useRef(0);
  const shortcutRef = useRef(() => {});
  const enabled = settings?.enabled ?? false;

  const resetSpeech = () => {
    stopSpeaking();
    setSpeaking(null);
    setSpeechError('');
  };

  const close = () => {
    requestId.current += 1;
    resetSpeech();
    setView(null);
  };

  useEffect(() => {
    if (!enabled) {
      close();
      return;
    }

    // Sự kiện phát ra từ trong khung của mình thì bỏ qua
    const isOwn = (event: Event) => event.composedPath().includes(host);

    const onMouseUp = (event: MouseEvent) => {
      if (isOwn(event) || event.button !== 0) return;
      // Chờ một nhịp để trình duyệt cập nhật vùng chọn
      setTimeout(() => {
        const selected = readSelection();
        if (!selected) return;
        setView((current) => (current?.kind === 'panel' ? current : { kind: 'trigger', ...selected }));
      });
    };
    const onMouseDown = (event: MouseEvent) => {
      if (!isOwn(event)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    // Cuộn trang thì nút nhỏ lệch chỗ nên ẩn đi
    const onScroll = () => setView((current) => (current?.kind === 'trigger' ? null : current));

    const onMessage = (message: TranslateSelectionMessage) => {
      if (message.type === 'translate-selection') shortcutRef.current();
    };

    browser.runtime.onMessage.addListener(onMessage);
    document.addEventListener('mouseup', onMouseUp, true);
    document.addEventListener('mousedown', onMouseDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      browser.runtime.onMessage.removeListener(onMessage);
      document.removeEventListener('mouseup', onMouseUp, true);
      document.removeEventListener('mousedown', onMouseDown, true);
      document.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [enabled, host]);

  if (!settings || !enabled) return null;

  const openPanel = async (text: string, rect: DOMRect) => {
    const id = ++requestId.current;
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    const position = placeNear(rect, PANEL, viewport);
    setCopyLabel('Copy');
    resetSpeech();
    setView({ kind: 'panel', text, position, response: null });

    const message: TranslateMessage = {
      type: 'translate',
      text,
      targetLang: settings.targetLang,
      tone: settings.tone,
    };
    let response: TranslateResponse;
    try {
      response = await browser.runtime.sendMessage<TranslateMessage, TranslateResponse>(message);
    } catch {
      // Hay gặp sau khi reload extension mà chưa tải lại trang
      response = { ok: false, error: 'Mất kết nối với extension. Tải lại trang rồi thử lại.' };
    }
    // Đã đóng hoặc đã mở đoạn khác trong lúc chờ thì bỏ kết quả cũ
    if (id === requestId.current) setView({ kind: 'panel', text, position, response });
  };

  // Gán lại mỗi lần render để listener ở trên luôn dùng settings mới nhất
  shortcutRef.current = () => {
    const selected = readSelection();
    if (selected) void openPanel(selected.text, selected.rect);
  };

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopyLabel('Đã copy');
    } catch {
      setCopyLabel('Không copy được');
    }
  };

  const toggleSpeech = (which: 'source' | 'result', value: string, lang: string) => {
    if (speaking === which) {
      resetSpeech();
      return;
    }
    const done = () => setSpeaking((current) => (current === which ? null : current));
    const started = speak(value, lang, done);
    setSpeaking(started ? which : null);
    setSpeechError(started ? '' : 'Máy chưa có giọng đọc cho ngôn ngữ này.');
  };

  if (!view) return null;

  if (view.kind === 'trigger') {
    const viewport = { width: window.innerWidth, height: window.innerHeight };
    const position = placeNear(view.rect, TRIGGER, viewport);
    return (
      <button
        type="button"
        className="trigger"
        style={position}
        aria-label="Dịch đoạn đã chọn"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => void openPanel(view.text, view.rect)}
      >
        文A
      </button>
    );
  }

  const { text, position, response } = view;
  // Chỗ còn lại tính từ góc trên trái của khung, để kéo to không tràn khỏi màn hình
  const panelStyle = {
    ...position,
    '--room-x': `${window.innerWidth - position.left - 8}px`,
    '--room-y': `${window.innerHeight - position.top - 8}px`,
  } as CSSProperties;
  return (
    <section className="panel" style={panelStyle} aria-label="Bản dịch">
      <header>
        <strong>
          {response?.ok && `${response.sourceLang} `}→ {LANGUAGES[settings.targetLang]}
        </strong>
        <button type="button" onClick={close} aria-label="Đóng">✕</button>
      </header>
      <div className="block block-source">
        <p className="source">{text}</p>
        {response?.ok && (
          <SpeakButton
            label="Đọc bản gốc"
            playing={speaking === 'source'}
            onClick={() => toggleSpeech('source', text, response.sourceCode)}
          />
        )}
      </div>
      <div className="block block-result">
        <p className="result" role="status">
          {!response ? 'Đang dịch…' : response.ok ? response.translation : response.error}
        </p>
        {response?.ok && (
          <SpeakButton
            label="Đọc bản dịch"
            playing={speaking === 'result'}
            onClick={() => toggleSpeech('result', response.translation, settings.targetLang)}
          />
        )}
      </div>
      {response?.ok && (
        <footer>
          <button type="button" onClick={() => void copy(response.translation)}>{copyLabel}</button>
        </footer>
      )}
      {speechError && <p className="hint" role="alert">{speechError}</p>}
    </section>
  );
}
