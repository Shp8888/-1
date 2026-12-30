import * as Speech from 'expo-speech';

let request = 0;
export function stopSpeaking() {
  request += 1;
  void Speech.stop().catch(() => undefined);
}
export function speakArabic(text: string, options: { enabled: boolean; rate: number; slower?: boolean }) {
  if (!options.enabled) return;
  const token = ++request;
  void Speech.stop().catch(() => undefined).then(() => {
    // Prevent queued speech from starting after opening a break or leaving a screen.
    if (token !== request) return;
    Speech.speak(text, {
      language: 'ar',
      rate: Math.max(0.4, Math.min(1.5, options.rate * (options.slower ? 0.75 : 1))),
    });
  });
}
