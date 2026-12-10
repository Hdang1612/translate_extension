import { storage } from '#imports';

export const LANGUAGES = {
  vi: 'Tiếng Việt',
  en: 'Tiếng Anh',
  ja: 'Tiếng Nhật',
} as const;

export const TONES = {
  natural: 'Tự nhiên',
  formal: 'Trang trọng',
  casual: 'Thân mật',
  technical: 'Kỹ thuật',
} as const;

export type Language = keyof typeof LANGUAGES;
export type Tone = keyof typeof TONES;

export interface Settings {
  enabled: boolean;
  targetLang: Language;
  tone: Tone;
}

export const settingsItem = storage.defineItem<Settings>('local:settings', {
  fallback: { enabled: true, targetLang: 'vi', tone: 'natural' },
});

// Để riêng khỏi settings: content script chạy trong trang web không cần đọc key
export const apiKeyItem = storage.defineItem<string>('local:geminiApiKey', {
  fallback: '',
});
