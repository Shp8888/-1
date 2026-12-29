import { Check, Lock, Star } from 'lucide-react';
import { BADGES } from '../data/badgesData';
import type { ChildProfile, MadarekStoreStats, MascotId } from '../types/madarek';
import { playSfx, speakArabic } from '../utils/audio';
import { Mascot, MASCOTS } from './Mascot';

interface RewardsScreenProps {
  profile: ChildProfile;
  stats: MadarekStoreStats;
  onSelectMascot: (id: MascotId) => void;
}

export function RewardsScreen({ profile, stats, onSelectMascot }: RewardsScreenProps) {
  return (
    <div className="space-y-6 pb-8">
      <header className="rounded-3xl bg-[#FBF6E6] border border-[#E8D8A9] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-right">
          <h1 className="font-display text-3xl font-extrabold text-[var(--mdk-ink)]">
            إنجازاتي ومكافآتي
          </h1>
          <p className="text-sm text-[var(--mdk-ink-muted)]">
            نحتفي بكل محاولة واستمرار — أنت تتقدم بخطواتك الجميلة يا {profile.name}!
          </p>
        </div>

        <div className="rounded-2xl bg-white/85 border border-[#E8D8A9] px-6 py-4 flex items-center gap-3">
          <Star size={32} className="text-[#D9A036] fill-[#D9A036]" />
          <div>
            <div className="font-display text-3xl font-extrabold text-[var(--mdk-ink)] tabular-nums leading-none">
              {stats.stars}
            </div>
            <div className="text-xs text-[var(--mdk-ink-muted)]">نجمة</div>
          </div>
        </div>
      </header>

      {/* Unlockable Mascots */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-[var(--mdk-ink)]">
          الشخصيات المرافقة
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {MASCOTS.map((m) => {
            const unlocked = stats.unlockedMascots.includes(m.id) || stats.stars >= m.starsRequired;
            const active = profile.mascot === m.id;
            return (
              <button
                key={m.id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  onSelectMascot(m.id);
                  playSfx('star', profile.soundEffects, profile.sensoryFlags.loudSounds);
                  speakArabic(`أهلاً! أنا ${m.name}، سأرافقك في رحلتك.`, {
                    enabled: profile.voiceEnabled,
                    rate: profile.speechRate,
                  });
                }}
                className={`rounded-3xl border-2 p-5 text-center space-y-2 transition ${
                  active
                    ? 'bg-[#EEF4EF] border-[var(--mdk-accent)]'
                    : unlocked
                      ? 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] hover:border-[var(--mdk-accent)] cursor-pointer'
                      : 'bg-[var(--mdk-surface-soft)] border-[var(--mdk-border)] opacity-65'
                }`}
              >
                <div className="flex justify-center">
                  <Mascot id={m.id} mood={active ? 'celebrating' : 'happy'} size={74} />
                </div>
                <div className="font-display text-lg font-bold text-[var(--mdk-ink)]">
                  {m.name}
                </div>
                <div className="text-xs text-[var(--mdk-ink-muted)]">{m.role}</div>
                <div className="pt-1 text-xs font-bold">
                  {active ? (
                    <span className="text-[var(--mdk-accent)] inline-flex items-center gap-1">
                      <Check size={14} /> رفيقك الحالي
                    </span>
                  ) : unlocked ? (
                    <span className="text-[var(--mdk-ink)]">اضغط للاختيار</span>
                  ) : (
                    <span className="text-[var(--mdk-ink-muted)] inline-flex items-center gap-1 tabular-nums">
                      <Lock size={13} /> يفتح عند {m.starsRequired} نجمة
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Badges */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-[var(--mdk-ink)]">
            شارات الإنجاز والمثابرة
          </h2>
          <span className="text-xs text-[var(--mdk-ink-muted)] tabular-nums">
            مفتوحة: {stats.unlockedBadges.length} من {BADGES.length}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGES.map((badge) => {
            const isUnlocked = stats.unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-3xl border p-5 flex items-center gap-4 ${
                  isUnlocked
                    ? 'bg-[var(--mdk-surface)] border-[#95B89E]'
                    : 'bg-[var(--mdk-surface-soft)] border-[var(--mdk-border)] opacity-70'
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 ${
                    isUnlocked ? 'bg-[#EEF4EF]' : 'bg-white/60 grayscale'
                  }`}
                >
                  {badge.icon}
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="font-display text-base font-bold text-[var(--mdk-ink)]">
                    {badge.title}
                  </div>
                  <p className="text-xs text-[var(--mdk-ink-muted)] leading-relaxed">
                    {badge.description}
                  </p>
                  <div className="text-[11px] font-bold text-[var(--mdk-accent)]">
                    {isUnlocked ? 'تم الحصول عليها ✓' : 'قيد الاكتشاف'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
