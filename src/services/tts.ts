const CASTELLANO_VOICE_NAME = 'es-ES';

let cachedVoice: SpeechSynthesisVoice | null = null;

function getCastellanoVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice) return cachedVoice;
  const voices = speechSynthesis.getVoices();
  const preferred = voices.find((v) =>
    v.lang === 'es-ES' && (v.name.includes('Alvaro') || v.name.includes('Elvira'))
  );
  const fallback = voices.find((v) => v.lang.startsWith('es-ES') || v.lang.startsWith('es_ES'));
  cachedVoice = preferred || fallback || null;
  return cachedVoice;
}

export function speak(
  text: string,
  options: { rate?: number; pitch?: number; onEnd?: () => void } = {}
): void {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = CASTELLANO_VOICE_NAME;
  utter.rate = options.rate ?? 1.0;
  utter.pitch = options.pitch ?? 1.0;
  const voice = getCastellanoVoice();
  if (voice) utter.voice = voice;
  if (options.onEnd) utter.onend = options.onEnd;
  speechSynthesis.speak(utter);
}

export function stopSpeaking(): void {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

export function isSpeaking(): boolean {
  return 'speechSynthesis' in window && speechSynthesis.speaking;
}

export function getAvailableCastellanoVoices(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return [];
  return speechSynthesis.getVoices().filter((v) => v.lang.startsWith('es'));
}

export function ensureVoicesLoaded(): Promise<void> {
  return new Promise((resolve) => {
    if (speechSynthesis.getVoices().length > 0) {
      resolve();
      return;
    }
    speechSynthesis.onvoiceschanged = () => resolve();
  });
}
