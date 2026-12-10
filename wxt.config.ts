import { defineConfig } from 'wxt';

// WXT tự sinh manifest.json từ file này và từ thư mục entrypoints/
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  // Tắt auto-import: viết import tường minh cho dễ học, và tránh WXT đoán nhầm export
  imports: false,
  manifest: {
    name: 'Dịch AI',
    description: 'Dịch đoạn bôi đen bằng AI, dùng cá nhân',
    permissions: ['storage'],
    host_permissions: ['https://generativelanguage.googleapis.com/*'],
    commands: {
      // Chọn phím không đụng phím tắt sẵn có; đổi ở brave://extensions/shortcuts
      'translate-selection': {
        suggested_key: { default: 'Alt+Q' },
        description: 'Dịch đoạn đang bôi đen',
      },
    },
  },
});
