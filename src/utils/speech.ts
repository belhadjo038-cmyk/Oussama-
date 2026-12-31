import type { AccentCode, TeacherId } from '../data/content';

interface SpeakOptions {
  accent?: AccentCode;
  teacher?: TeacherId;
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(text: string, options: SpeakOptions = {}): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onEnd?.();
    return;
  }

  const { accent = 'US', teacher = 'emma', rate = 0.95, onStart, onEnd } = options;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = accent === 'UK' ? 'en-GB' : 'en-US';
    utterance.lang = targetLang;
    utterance.rate = rate;
    utterance.pitch = teacher === 'emma' ? 1.08 : 0.9;

    const voices = window.speechSynthesis.getVoices();
    const matchingVoice = voices.find(
      (v) => v.lang.toLowerCase() === targetLang.toLowerCase()
    ) || voices.find((v) => v.lang.toLowerCase().startsWith('en'));

    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();

    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}
