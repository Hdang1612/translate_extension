import { LANGUAGES, TONES, type Language, type Settings, type Tone } from '../utils/settings';

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
}

/** Hai ô chọn dùng chung cho popup và trang cài đặt. */
export function LanguageToneFields({ settings, onChange }: Props) {
  return (
    <>
      <label className="field">
        <span>Dịch sang</span>
        <select
          value={settings.targetLang}
          onChange={(e) => onChange({ targetLang: e.target.value as Language })}
        >
          {Object.entries(LANGUAGES).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Giọng văn</span>
        <select value={settings.tone} onChange={(e) => onChange({ tone: e.target.value as Tone })}>
          {Object.entries(TONES).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
    </>
  );
}
