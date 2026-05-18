type RecognitionCallback = (transcript: string, isFinal: boolean) => void;

let recognition: SpeechRecognition | null = null;

export function isSTTSupported(): boolean {
  return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
}

export function startRecognition(onResult: RecognitionCallback, onEnd?: () => void): void {
  if (!isSTTSupported()) return;
  const SpeechRecognitionClass =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  recognition = new SpeechRecognitionClass();
  recognition!.lang = 'es-ES';
  recognition!.continuous = false;
  recognition!.interimResults = true;
  recognition!.onresult = (event: SpeechRecognitionEvent) => {
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      onResult(result[0].transcript, result.isFinal);
    }
  };
  if (onEnd) recognition!.onend = onEnd;
  recognition!.start();
}

export function stopRecognition(): void {
  recognition?.stop();
  recognition = null;
}

export function abortRecognition(): void {
  recognition?.abort();
  recognition = null;
}
