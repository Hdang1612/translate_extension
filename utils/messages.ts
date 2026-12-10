import type { Language, Tone } from './settings';

// "Hợp đồng" giữa content script và service worker. Message chỉ chở được dữ liệu dạng JSON.
export interface TranslateMessage {
  type: 'translate';
  text: string;
  targetLang: Language;
  tone: Tone;
}

// Chiều ngược lại: service worker báo content script khi người dùng bấm phím tắt
export interface TranslateSelectionMessage {
  type: 'translate-selection';
}

export type TranslateResponse =
  | { ok: true; sourceLang: string; translation: string }
  | { ok: false; error: string };
