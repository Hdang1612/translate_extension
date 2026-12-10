import { browser } from 'wxt/browser';
import { LanguageToneFields } from '../../components/LanguageToneFields';
import { useSettings } from '../../utils/useSettings';

export function App() {
  const [settings, update] = useSettings();
  if (!settings) return null;

  return (
    <main>
      <header>
        <h1>Dịch AI</h1>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) => update({ enabled: e.target.checked })}
          />
          {settings.enabled ? 'Đang bật' : 'Đang tắt'}
        </label>
      </header>
      <LanguageToneFields settings={settings} onChange={update} />
      <button type="button" onClick={() => void browser.runtime.openOptionsPage()}>
        Mở cài đặt
      </button>
    </main>
  );
}
