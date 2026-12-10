import { defineBackground } from '#imports';
import { browser } from 'wxt/browser';
import { translateWithGemini } from '../utils/gemini';
import type { TranslateMessage, TranslateSelectionMessage } from '../utils/messages';
import { apiKeyItem } from '../utils/settings';

// Service worker: nơi duy nhất đọc API key và gọi ra mạng
export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message: TranslateMessage, _sender, sendResponse) => {
    if (message.type !== 'translate') return;

    void apiKeyItem
      .getValue()
      .then((apiKey) => translateWithGemini(message, apiKey))
      .then(sendResponse);

    return true; // giữ kênh mở để trả lời sau
  });

  browser.commands.onCommand.addListener((command, tab) => {
    if (command !== 'translate-selection' || tab?.id === undefined) return;
    const message: TranslateSelectionMessage = { type: 'translate-selection' };
    // Trang nội bộ của trình duyệt không có content script nên gửi sẽ lỗi, bỏ qua
    browser.tabs.sendMessage(tab.id, message).catch(() => {});
  });
});
