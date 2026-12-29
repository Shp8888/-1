import { ArrowLeft } from 'lucide-react';
import { WORLDS } from '../data/worldsData';
import type { ChildProfile, LearningWorldId, MadarekStoreStats } from '../types/madarek';

interface WorldsScreenProps {
  profile: ChildProfile;
  stats: MadarekStoreStats;
  onOpenWorld: (worldId: LearningWorldId) => void;
}

export function WorldsScreen({ profile, stats, onOpenWorld }: WorldsScreenProps) {
  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-1">
        <h1 className="font-display text-3xl font-extrabold text-[var(--mdk-ink)]">
          العوالم التعليمية
        </h1>
        <p className="text-sm sm:text-base text-[var(--mdk-ink-muted)]">
          اختر عالماً لتستكشف بطاقاته التعليمية وألعابه التفاعلية وتجاربه الممتعة.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {WORLDS.map((world) => {
          const progress = stats.worldProgress[world.id] || 0;
          const isFocus = profile.focusWorlds.includes(world.id);
          return (
            <button
              key={world.id}
              type="button"
              onClick={() => onOpenWorld(world.id)}
              className={`rounded-3xl ${world.bgClass} border ${world.borderClass} p-6 text-right flex flex-col gap-4 hover:opacity-95 active:scale-[0.99] transition cursor-pointer`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/80 flex items-center justify-center text-4xl shrink-0">
                  {world.emoji}
                </div>
                <div className="text-xs text-[var(--mdk-ink-muted)] tabular-nums">
                  {world.ageRange}
                  {isFocus ? ' · من أولوياتك' : ''}
                </div>
              </div>

              <div className="space-y-1.5 flex-1">
                <h2 className="font-display text-2xl font-bold text-[var(--mdk-ink)]">
                  {world.title}
                </h2>
                <p className="text-sm text-[var(--mdk-ink-muted)] leading-relaxed">
                  {world.description}
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs font-medium text-[var(--mdk-ink)] tabular-nums">
                  <span>نسبة الإنجاز</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white/80 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(progress > 0 ? 8 : 0, progress)}%`,
                      backgroundColor: world.accentColor,
                    }}
                  />
                </div>
                <div className="pt-1 flex items-center gap-1.5 text-sm font-bold text-[var(--mdk-ink)]">
                  <span>ادخل العالم</span>
                  <ArrowLeft size={16} />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
