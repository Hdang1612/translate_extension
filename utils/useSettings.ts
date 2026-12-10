import { useEffect, useState } from 'react';
import { settingsItem, type Settings } from './settings';

/** Đọc settings và tự cập nhật khi nơi khác (popup, options) thay đổi. */
export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    void settingsItem.getValue().then(setSettings);
    return settingsItem.watch(setSettings);
  }, []);

  const update = (patch: Partial<Settings>) => {
    if (!settings) return;
    const next = { ...settings, ...patch };
    setSettings(next);
    void settingsItem.setValue(next);
  };

  return [settings, update] as const;
}
