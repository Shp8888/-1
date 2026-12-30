import { useAudioPlayer } from 'expo-audio';
import { useCallback } from 'react';

type Effect = 'tap' | 'gentleTry' | 'hint' | 'complete';
export function useSoundEffects(enabled: boolean, soften: boolean) {
  const tap = useAudioPlayer(require('../../assets/sounds/tap.wav'));
  const gentleTry = useAudioPlayer(require('../../assets/sounds/gentleTry.wav'));
  const hint = useAudioPlayer(require('../../assets/sounds/hint.wav'));
  const complete = useAudioPlayer(require('../../assets/sounds/complete.wav'));
  return useCallback((effect: Effect) => {
    if (!enabled) return;
    const player = { tap, gentleTry, hint, complete }[effect];
    try {
      player.volume = soften ? 0.045 : 0.085;
      void player.seekTo(0).then(() => player.play()).catch(() => undefined);
    } catch {
      // The learning activity can continue even if audio is unavailable.
    }
  }, [enabled, soften, tap, gentleTry, hint, complete]);
}
