import * as Speech from 'expo-speech';
import type { VietnameseAccent } from '@v4a/shared-types';

export function speakVietnameseNative(
  text: string,
  options?: { speed?: number; accent?: VietnameseAccent; onDone?: () => void }
): void {
  Speech.stop();
  Speech.speak(text, {
    language: 'vi-VN',
    rate: options?.speed ?? 1.0,
    pitch: options?.accent === 'south' ? 0.95 : 1.03,
    onDone: () => options?.onDone?.(),
    onStopped: () => options?.onDone?.(),
    onError: () => options?.onDone?.(),
  });
}

export function stopVietnameseNative(): void {
  Speech.stop();
}
