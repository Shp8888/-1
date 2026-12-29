import { useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { COLORS_DATA } from '../data/worldsData';
import type { ChildProfile } from '../types/madarek';
import { playSfx, speakArabic } from '../utils/audio';

interface InteractiveColoringPadProps {
  profile: ChildProfile;
  onSaveColoring: () => void;
}

type DrawingId = 'flower' | 'house' | 'fish';

const PALETTE = COLORS_DATA.slice(0, 9);

export function InteractiveColoringPad({ profile, onSaveColoring }: InteractiveColoringPadProps) {
  const [drawing, setDrawing] = useState<DrawingId>('flower');
  const [brush, setBrush] = useState<string>('#E68A3E');
  const [fills, setFills] = useState<Record<string, string>>({});
  const [savedNotice, setSavedNotice] = useState(false);

  const paint = (partId: string) => {
    playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
    setFills((prev) => ({ ...prev, [partId]: brush }));
    setSavedNotice(false);
  };

  const getFill = (partId: string) => fills[partId] || '#FFFFFF';

  return (
    <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-[var(--mdk-ink)]">
            لوحة التلوين التفاعلية
          </h3>
          <p className="text-xs sm:text-sm text-[var(--mdk-ink-muted)]">
            اختر لوناً ثم المس أي جزء في الرسمة لتلوينه بكل هدوء.
          </p>
        </div>

        <div className="flex gap-2">
          {[
            { id: 'flower' as DrawingId, label: '🌸 زهرة' },
            { id: 'house' as DrawingId, label: '🏠 بيت' },
            { id: 'fish' as DrawingId, label: '🐟 سمكة' },
          ].map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setDrawing(d.id);
                setFills({});
                setSavedNotice(false);
              }}
              className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-bold cursor-pointer ${
                drawing === d.id
                  ? 'bg-[var(--mdk-accent)] border-[var(--mdk-accent)] text-white'
                  : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] text-[var(--mdk-ink)]'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Color Palette */}
      <div className="flex flex-wrap gap-2.5">
        {PALETTE.map((c) => {
          const isSelected = brush === c.hex;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setBrush(c.hex);
                playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
                speakArabic(c.name, { enabled: profile.voiceEnabled, rate: profile.speechRate });
              }}
              className={`min-h-[44px] px-3 rounded-2xl border-2 flex items-center gap-2 text-xs font-bold cursor-pointer transition ${
                isSelected
                  ? 'border-[var(--mdk-ink)] bg-[var(--mdk-surface-soft)] scale-[1.03]'
                  : 'border-[var(--mdk-border)] bg-[var(--mdk-surface)]'
              }`}
            >
              <span
                className="w-6 h-6 rounded-full border border-black/15"
                style={{ backgroundColor: c.hex }}
              />
              <span>{c.name}</span>
            </button>
          );
        })}
      </div>

      {/* SVG Coloring Canvas */}
      <div className="rounded-2xl bg-[#FAF7F2] border border-[var(--mdk-border)] p-4 flex items-center justify-center">
        {drawing === 'flower' && (
          <svg width="260" height="240" viewBox="0 0 260 240" className="cursor-pointer">
            <rect x="123" y="135" width="14" height="82" rx="6" fill={getFill('stem')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('stem')} />
            <ellipse cx="96" cy="176" rx="28" ry="13" transform="rotate(-24 96 176)" fill={getFill('leafL')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('leafL')} />
            <ellipse cx="164" cy="176" rx="28" ry="13" transform="rotate(24 164 176)" fill={getFill('leafR')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('leafR')} />
            <circle cx="130" cy="56" r="24" fill={getFill('p1')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('p1')} />
            <circle cx="168" cy="84" r="24" fill={getFill('p2')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('p2')} />
            <circle cx="154" cy="128" r="24" fill={getFill('p3')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('p3')} />
            <circle cx="106" cy="128" r="24" fill={getFill('p4')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('p4')} />
            <circle cx="92" cy="84" r="24" fill={getFill('p5')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('p5')} />
            <circle cx="130" cy="96" r="23" fill={getFill('center')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('center')} />
          </svg>
        )}

        {drawing === 'house' && (
          <svg width="260" height="240" viewBox="0 0 260 240" className="cursor-pointer">
            <circle cx="212" cy="46" r="24" fill={getFill('sun')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('sun')} />
            <polygon points="44,110 130,38 216,110" fill={getFill('roof')} stroke="#1D3557" strokeWidth="3" strokeLinejoin="round" onClick={() => paint('roof')} />
            <rect x="64" y="110" width="132" height="102" rx="6" fill={getFill('wall')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('wall')} />
            <rect x="112" y="150" width="36" height="62" rx="4" fill={getFill('door')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('door')} />
            <rect x="78" y="128" width="26" height="26" rx="4" fill={getFill('winL')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('winL')} />
            <rect x="156" y="128" width="26" height="26" rx="4" fill={getFill('winR')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('winR')} />
          </svg>
        )}

        {drawing === 'fish' && (
          <svg width="280" height="220" viewBox="0 0 280 220" className="cursor-pointer">
            <polygon points="196,110 256,64 256,156" fill={getFill('tail')} stroke="#1D3557" strokeWidth="3" strokeLinejoin="round" onClick={() => paint('tail')} />
            <ellipse cx="136" cy="110" rx="76" ry="48" fill={getFill('body')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('body')} />
            <path d="M100 66 Q130 28 160 66 Z" fill={getFill('finTop')} stroke="#1D3557" strokeWidth="3" strokeLinejoin="round" onClick={() => paint('finTop')} />
            <ellipse cx="122" cy="122" rx="18" ry="12" fill={getFill('finSide')} stroke="#1D3557" strokeWidth="3" onClick={() => paint('finSide')} />
            <circle cx="88" cy="98" r="8" fill="#FFFFFF" stroke="#1D3557" strokeWidth="2.5" />
            <circle cx="86" cy="98" r="3.5" fill="#1D3557" />
            <circle cx="38" cy="82" r="10" fill={getFill('b1')} stroke="#1D3557" strokeWidth="2.5" onClick={() => paint('b1')} />
            <circle cx="48" cy="52" r="7" fill={getFill('b2')} stroke="#1D3557" strokeWidth="2.5" onClick={() => paint('b2')} />
          </svg>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setFills({});
            setSavedNotice(false);
          }}
          className="min-h-[44px] px-4 rounded-xl border border-[var(--mdk-border)] text-xs font-medium text-[var(--mdk-ink-muted)] flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw size={15} /> مسح التلوين
        </button>

        <button
          type="button"
          onClick={() => {
            playSfx('complete', profile.soundEffects, profile.sensoryFlags.loudSounds);
            speakArabic('أحسنت يا فنان! لوحتك جميلة جداً!', {
              enabled: profile.voiceEnabled,
              rate: profile.speechRate,
            });
            setSavedNotice(true);
            onSaveColoring();
          }}
          className="min-h-[48px] px-6 rounded-2xl bg-[var(--mdk-accent)] hover:bg-[var(--mdk-accent-hover)] text-white font-bold text-sm flex items-center gap-2 cursor-pointer"
        >
          <Check size={18} />
          <span>{savedNotice ? 'رائع! تم حفظ لوحتك (+2 نجمة)' : 'انتهيت من التلوين!'}</span>
        </button>
      </div>
    </div>
  );
}
