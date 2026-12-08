import type { VietnameseAccent } from '@v4a/shared-types';

export function speakVietnamese(
  text: string,
  options?: { speed?: number; accent?: VietnameseAccent; onEnd?: () => void }
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'vi-VN';
  utterance.rate = options?.speed ?? 1.0;

  // Slightly differentiate pitch for Northern vs Southern demo preview
  // when browser only provides a single vi-VN TTS voice.
  const voices = window.speechSynthesis.getVoices();
  const viVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('vi'));
  if (viVoices.length > 1 && options?.accent === 'south') {
    utterance.voice = viVoices[1] ?? viVoices[0] ?? null;
  } else if (viVoices.length > 0) {
    utterance.voice = viVoices[0] ?? null;
  }

  if (options?.accent === 'south' && viVoices.length <= 1) {
    utterance.pitch = 0.94;
  } else {
    utterance.pitch = 1.02;
  }

  utterance.onend = () => options?.onEnd?.();
  utterance.onerror = () => options?.onEnd?.();
  window.speechSynthesis.speak(utterance);
}

export function stopVietnameseSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
