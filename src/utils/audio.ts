// Web Speech API + gentle synthesized Web Audio sound effects (zero external assets, child-safe)

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0,
  endFreq?: number
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

export function playSfx(
  kind: 'tap' | 'correct' | 'gentleTry' | 'hint' | 'complete' | 'flip' | 'star',
  enabled: boolean,
  soften = false
) {
  if (!enabled) return;
  const vol = soften ? 0.045 : 0.085;

  switch (kind) {
    case 'tap':
      playTone(440, 0.08, 'sine', vol * 0.6, 0, 510);
      break;
    case 'flip':
      playTone(360, 0.09, 'triangle', vol * 0.55, 0, 480);
      break;
    case 'correct':
      playTone(523.25, 0.16, 'sine', vol, 0);
      playTone(659.25, 0.18, 'sine', vol, 0.1);
      playTone(783.99, 0.28, 'sine', vol * 0.9, 0.2);
      break;
    case 'gentleTry':
      // Warm calm wooden nudge — never a harsh buzzer!
      playTone(320, 0.16, 'triangle', vol * 0.75, 0, 280);
      playTone(290, 0.2, 'triangle', vol * 0.55, 0.14, 260);
      break;
    case 'hint':
      playTone(440, 0.14, 'sine', vol * 0.7, 0);
      playTone(554.37, 0.18, 'sine', vol * 0.7, 0.11);
      break;
    case 'star':
      playTone(659.25, 0.14, 'triangle', vol, 0);
      playTone(880, 0.22, 'sine', vol * 0.9, 0.09);
      break;
    case 'complete':
      playTone(523.25, 0.16, 'sine', vol, 0);
      playTone(659.25, 0.16, 'sine', vol, 0.12);
      playTone(783.99, 0.18, 'sine', vol, 0.24);
      playTone(1046.5, 0.36, 'sine', vol * 0.95, 0.36);
      break;
  }
}

export function playAnimalSound(animalSoundId: string, enabled: boolean, soften = false) {
  if (!enabled) return;
  const vol = soften ? 0.05 : 0.1;

  switch (animalSoundId) {
    case 'cat':
      playTone(520, 0.22, 'triangle', vol, 0, 740);
      playTone(740, 0.32, 'triangle', vol * 0.85, 0.2, 430);
      break;
    case 'dog':
      playTone(240, 0.12, 'sawtooth', vol * 0.45, 0, 170);
      playTone(260, 0.13, 'sawtooth', vol * 0.45, 0.22, 165);
      break;
    case 'bird':
      playTone(1350, 0.09, 'sine', vol * 0.65, 0, 1950);
      playTone(1500, 0.09, 'sine', vol * 0.65, 0.14, 2100);
      playTone(1420, 0.12, 'sine', vol * 0.6, 0.29, 1850);
      break;
    case 'duck':
      playTone(430, 0.14, 'sawtooth', vol * 0.35, 0, 320);
      playTone(420, 0.15, 'sawtooth', vol * 0.35, 0.21, 300);
      break;
    case 'lion':
      playTone(130, 0.38, 'sawtooth', vol * 0.4, 0, 82);
      playTone(115, 0.32, 'triangle', vol * 0.5, 0.18, 70);
      break;
    case 'sheep':
      playTone(360, 0.08, 'triangle', vol * 0.7, 0, 340);
      playTone(370, 0.08, 'triangle', vol * 0.7, 0.09, 345);
      playTone(355, 0.12, 'triangle', vol * 0.65, 0.18, 325);
      break;
    case 'frog':
      playTone(180, 0.12, 'square', vol * 0.25, 0, 290);
      playTone(175, 0.13, 'square', vol * 0.25, 0.22, 285);
      break;
    case 'bee':
      playTone(215, 0.45, 'sawtooth', vol * 0.22, 0, 235);
      break;
    case 'elephant':
      playTone(290, 0.25, 'sawtooth', vol * 0.35, 0, 620);
      playTone(620, 0.3, 'triangle', vol * 0.4, 0.22, 340);
      break;
    case 'cow':
      playTone(165, 0.42, 'triangle', vol * 0.7, 0, 140);
      playTone(140, 0.25, 'triangle', vol * 0.5, 0.4, 128);
      break;
    case 'whale':
      playTone(320, 0.55, 'sine', vol * 0.7, 0, 210);
      playTone(240, 0.5, 'sine', vol * 0.65, 0.52, 420);
      break;
    case 'dolphin':
      playTone(1200, 0.1, 'sine', vol * 0.55, 0, 1850);
      playTone(1450, 0.12, 'sine', vol * 0.55, 0.14, 2200);
      break;
    default:
      playTone(500, 0.15, 'sine', vol * 0.7, 0, 650);
  }
}

let cachedArabicVoice: SpeechSynthesisVoice | null = null;

function pickArabicVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  if (cachedArabicVoice) return cachedArabicVoice;
  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => v.lang.toLowerCase().startsWith('ar-sa')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('ar-eg')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('ar-ae')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
  if (preferred) cachedArabicVoice = preferred;
  return preferred || null;
}

export function stopSpeaking() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakArabic(
  text: string,
  opts: {
    enabled?: boolean;
    rate?: number;
    slower?: boolean;
    pitch?: number;
  } = {}
) {
  const { enabled = true, rate = 0.88, slower = false, pitch = 1.04 } = opts;
  if (!enabled || !text.trim()) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-SA';
    const voice = pickArabicVoice();
    if (voice) utterance.voice = voice;
    const baseRate = Math.max(0.55, Math.min(1.2, rate));
    utterance.rate = slower ? Math.max(0.55, baseRate * 0.74) : baseRate;
    utterance.pitch = pitch;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Web Speech API optional fallback
  }
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedArabicVoice = null;
    pickArabicVoice();
  };
}
