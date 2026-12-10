import { useEffect, useState, type FormEvent } from 'react';
import { LanguageToneFields } from '../../components/LanguageToneFields';
import { apiKeyItem } from '../../utils/settings';
import { useSettings } from '../../utils/useSettings';

export function App() {
  const [settings, update] = useSettings();
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void apiKeyItem.getValue().then(setApiKey);
  }, []);

  const saveKey = async (event: FormEvent) => {
    event.preventDefault();
    await apiKeyItem.setValue(apiKey.trim());
    setSaved(true);
  };

  if (!settings) return null;

  return (
    <main>
      <h1>Cài đặt Dịch AI</h1>

      <section>
        <h2>Bản dịch</h2>
        <LanguageToneFields settings={settings} onChange={update} />
        <p className="hint">Thay đổi được lưu ngay.</p>
      </section>

      <section>
        <h2>Gemini</h2>
        <form onSubmit={saveKey}>
          <label className="field">
            <span>API key</span>
            <input
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => {
                setApiKey(e.target.value);
                setSaved(false);
              }}
            />
          </label>
          <div className="row">
            <button type="submit" className="primary">Lưu key</button>
            <button type="button" onClick={() => setShowKey(!showKey)}>
              {showKey ? 'Ẩn' : 'Hiện'}
            </button>
            <span className="hint" role="status">{saved ? 'Đã lưu' : ''}</span>
          </div>
        </form>
        <p className="hint">Lấy key ở aistudio.google.com. Key chỉ lưu trên máy này. Gói miễn phí: Google có thể dùng nội dung bạn gửi, đừng dịch thông tin nhạy cảm.</p>
      </section>
    </main>
  );
}
