import { useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import type { ChildProfile, FlashcardItem } from '../types/madarek';
import { playAnimalSound, playSfx, speakArabic } from '../utils/audio';
import { ShapeSvg } from './ShapeSvg';

interface FlashcardsDeckProps {
  cards: FlashcardItem[];
  profile: ChildProfile;
  title?: string;
}

export function FlashcardsDeck({ cards, profile, title }: FlashcardsDeckProps) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = cards[idx] || cards[0];
  if (!card) return null;

  const handleFlip = () => {
    setFlipped((f) => !f);
    playSfx('flip', profile.soundEffects, profile.sensoryFlags.loudSounds);
    if (!flipped) {
      speakArabic(card.audioText, { enabled: profile.voiceEnabled, rate: profile.speechRate });
    }
  };

  const goPrev = () => {
    setFlipped(false);
    setIdx((p) => (p - 1 + cards.length) % cards.length);
    playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
  };

  const goNext = () => {
    setFlipped(false);
    setIdx((p) => (p + 1) % cards.length);
    playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        {title && (
          <h3 className="font-display text-xl font-bold text-[var(--mdk-ink)]">{title}</h3>
        )}
        <span className="text-sm text-[var(--mdk-ink-muted)] tabular-nums">
          بطاقة {idx + 1} من {cards.length}
        </span>
      </div>

      {/* 3D Flip Card */}
      <div className="flip-stage w-full max-w-lg mx-auto h-72 sm:h-80">
        <button
          type="button"
          onClick={handleFlip}
          className="w-full h-full cursor-pointer text-center block"
          aria-label="اقلب البطاقة التعليمية"
        >
          <div className={`flip-card-inner ${flipped ? 'is-flipped' : ''}`}>
            {/* Front */}
            <div className="flip-face rounded-3xl bg-[var(--mdk-surface)] border-2 border-[var(--mdk-sage-border)] p-6 flex flex-col items-center justify-center gap-3">
              {card.frontShapeId ? (
                <ShapeSvg
                  shapeId={card.frontShapeId}
                  fill={card.frontColorHex || '#5E7F69'}
                  size={104}
                />
              ) : card.frontColorHex && !card.frontShapeId ? (
                <div
                  className="w-28 h-28 rounded-3xl border-2 border-black/15"
                  style={{ backgroundColor: card.frontColorHex }}
                />
              ) : card.frontVisual && card.frontPrimary.length > 2 ? (
                <span className="text-6xl leading-none">{card.frontVisual}</span>
              ) : null}

              <div className="font-display text-5xl sm:text-6xl font-extrabold text-[var(--mdk-ink)]">
                {card.frontPrimary}
              </div>

              {card.frontSub && (
                <div className="text-base font-medium text-[var(--mdk-ink-muted)]">
                  {card.frontSub}
                </div>
              )}

              <span className="text-xs text-[var(--mdk-accent)] font-medium mt-1">
                المس البطاقة لاكتشاف المزيد
              </span>
            </div>

            {/* Back */}
            <div className="flip-face flip-face-back rounded-3xl bg-[#EEF4EF] border-2 border-[var(--mdk-accent)] p-6 flex flex-col items-center justify-center gap-3">
              {card.frontVisual && (
                <span className="text-5xl leading-none">{card.frontVisual}</span>
              )}
              <h4 className="font-display text-2xl sm:text-3xl font-bold text-[var(--mdk-ink)]">
                {card.backTitle}
              </h4>
              <p className="text-base text-[var(--mdk-ink)] max-w-sm leading-relaxed">
                {card.backDetail}
              </p>
              {card.backExtra && (
                <p className="text-xs sm:text-sm text-[var(--mdk-ink-muted)]">
                  {card.backExtra}
                </p>
              )}
            </div>
          </div>
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={goPrev}
          className="min-h-[48px] px-5 rounded-2xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] text-sm font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
        >
          <ChevronRight size={18} />
          <span>السابق</span>
        </button>

        <button
          type="button"
          onClick={() =>
            speakArabic(card.audioText, { enabled: true, rate: profile.speechRate })
          }
          className="min-h-[48px] px-5 rounded-2xl bg-[var(--mdk-accent)] hover:bg-[var(--mdk-accent-hover)] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
        >
          <Volume2 size={18} />
          <span>اسمع النطق</span>
        </button>

        {card.animalSoundId && (
          <button
            type="button"
            onClick={() =>
              playAnimalSound(card.animalSoundId!, true, profile.sensoryFlags.loudSounds)
            }
            className="min-h-[48px] px-5 rounded-2xl bg-[#F4F2FA] border border-[#D9D2EC] text-[var(--mdk-ink)] text-sm font-bold cursor-pointer"
          >
            🔊 صوت الحيوان
          </button>
        )}

        <button
          type="button"
          onClick={goNext}
          className="min-h-[48px] px-5 rounded-2xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] text-sm font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
        >
          <span>التالي</span>
          <ChevronLeft size={18} />
        </button>
      </div>
    </div>
  );
}
