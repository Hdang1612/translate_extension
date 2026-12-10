// Đọc thành tiếng bằng Web Speech API: dùng giọng có sẵn trên máy, không tốn hạn mức AI.

// Trình duyệt nạp danh sách giọng khá chậm, hỏi trước một lần để lúc bấm nút đã có
window.speechSynthesis.getVoices();

const baseLang = (code: string) => code.toLowerCase().split(/[-_]/)[0];

/** Trả về false nếu máy không có giọng cho ngôn ngữ này. onEnd chạy khi đọc xong, bị dừng hoặc lỗi. */
export function speak(text: string, lang: string, onEnd: () => void): boolean {
  const voice = window.speechSynthesis.getVoices().find((v) => baseLang(v.lang) === baseLang(lang));
  if (!voice) return false;

  stopSpeaking();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.onend = onEnd;
  utterance.onerror = onEnd;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking() {
  window.speechSynthesis.cancel();
}
