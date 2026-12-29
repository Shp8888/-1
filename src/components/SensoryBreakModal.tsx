import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { MascotId } from '../types/madarek';
import { Mascot } from './Mascot';

interface SensoryBreakModalProps {
  open: boolean;
  mascotId: MascotId;
  onClose: () => void;
}

const PHASES = [
  { label: 'استنشق بهدوء', hint: 'خذ نفساً عميقاً من أنفك...' },
  { label: 'تمهّل قليلاً', hint: 'أبقِ الهواء لحظة بلطف...' },
  { label: 'أخرج الهواء', hint: 'ازفر ببطء واسترخِ...' },
];

export function SensoryBreakModal({ open, mascotId, onClose }: SensoryBreakModalProps) {
  const [phaseIdx, setPhaseIdx] = useState(0);

  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => {
      setPhaseIdx((p) => (p + 1) % PHASES.length);
    }, 3500);
    return () => window.clearInterval(id);
  }, [open]);

  if (!open) return null;
  const phase = PHASES[phaseIdx];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1D3557]/35 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="استراحة تنفس هادئة"
    >
      <div className="w-full max-w-md bg-[var(--mdk-surface)] border border-[var(--mdk-border)] rounded-3xl p-6 text-center space-y-5 shadow-lg animate-soft-pop">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[var(--mdk-surface-soft)] text-[var(--mdk-ink)] flex items-center justify-center cursor-pointer"
            aria-label="إغلاق الاستراحة"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-[var(--mdk-ink)]">
            استراحة هادئة
          </h2>
          <p className="text-sm text-[var(--mdk-ink-muted)]">
            خذ وقتك يا صديقي، لا داعي للعجلة أبداً
          </p>
        </div>

        <div className="flex items-center justify-center py-4">
          <div className="w-40 h-40 rounded-full bg-[var(--mdk-accent-soft)] border-2 border-[var(--mdk-sage-border)] flex items-center justify-center animate-calm-breathe">
            <Mascot id={mascotId} mood="calm" size={88} />
          </div>
        </div>

        <div className="space-y-1">
          <div className="font-display text-xl font-bold text-[var(--mdk-accent)]">
            {phase.label}
          </div>
          <p className="text-sm text-[var(--mdk-ink-muted)]">{phase.hint}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[50px] rounded-2xl bg-[var(--mdk-accent)] hover:bg-[var(--mdk-accent-hover)] text-white font-semibold text-base transition-colors cursor-pointer"
        >
          أنا جاهز للعودة
        </button>
      </div>
    </div>
  );
}
