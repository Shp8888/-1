import { useState } from 'react';
import { GAME_TYPES } from '../data/gameGenerators';
import { WORLDS } from '../data/worldsData';
import type { GameType, LearningWorldId } from '../types/madarek';

interface GamesHubScreenProps {
  onStartGame: (worldId: LearningWorldId, gameType: GameType) => void;
  onOpenAppleActivity: () => void;
}

export function GamesHubScreen({ onStartGame, onOpenAppleActivity }: GamesHubScreenProps) {
  const [selectedWorld, setSelectedWorld] = useState<LearningWorldId>('letters');

  const availableGames = GAME_TYPES.filter(
    (g) => g.worlds.includes(selectedWorld) || g.id === 'choice' || g.id === 'flashcards'
  );

  return (
    <div className="space-y-6 pb-8">
      <header className="space-y-1">
        <h1 className="font-display text-3xl font-extrabold text-[var(--mdk-ink)]">
          الألعاب التعليمية
        </h1>
        <p className="text-sm sm:text-base text-[var(--mdk-ink-muted)]">
          اختر العالم ثم اختر اللعبة التي تحبها — كل لعبة تتكيّف تلقائياً مع وتيرتك!
        </p>
      </header>

      {/* Featured Screen 5 & 6 Apple Counting -> Drag & Drop */}
      <button
        type="button"
        onClick={onOpenAppleActivity}
        className="w-full rounded-3xl bg-[#FDF2EB] border-2 border-[#ECD7C6] p-5 text-right flex flex-col sm:flex-row items-center justify-between gap-4 hover:opacity-95 transition cursor-pointer"
      >
        <div className="flex items-center gap-4">
          <span className="text-4xl leading-none">🍎</span>
          <div className="space-y-0.5">
            <div className="font-display text-xl font-bold text-[var(--mdk-ink)]">
              العد بالتفاحات ← السحب والإفلات (النشاط التكيفي الرئيسي)
            </div>
            <p className="text-xs sm:text-sm text-[var(--mdk-ink-muted)]">
              الشاشتين 5 و6: يراقب المحاولات والوقت ويتحوّل تلقائياً إلى السلة ويسجّل النتيجة للمبرمجة الثالثة.
            </p>
          </div>
        </div>
        <span className="min-h-[44px] px-5 rounded-2xl bg-[var(--mdk-accent)] text-white text-sm font-bold flex items-center whitespace-nowrap shrink-0">
          ابدأ النشاط
        </span>
      </button>

      {/* World selector tabs */}
      <div className="flex flex-wrap gap-2">
        {WORLDS.map((w) => {
          const active = selectedWorld === w.id;
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => setSelectedWorld(w.id)}
              className={`min-h-[46px] px-4 rounded-2xl border text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
                active
                  ? 'bg-[var(--mdk-accent)] border-[var(--mdk-accent)] text-white'
                  : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] text-[var(--mdk-ink)] hover:bg-[var(--mdk-surface-soft)]'
              }`}
            >
              <span>{w.emoji}</span>
              <span className="whitespace-nowrap">{w.title.replace('عالم ', '')}</span>
            </button>
          );
        })}
      </div>

      {/* All 10 Game Types grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {availableGames.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => onStartGame(selectedWorld, game.id)}
            className={`rounded-3xl ${game.bgClass} border ${game.borderClass} p-5 text-right space-y-3 hover:opacity-95 active:scale-[0.99] transition cursor-pointer flex flex-col justify-between min-h-[150px]`}
          >
            <div className="flex items-start justify-between">
              <span className="text-4xl leading-none">{game.emoji}</span>
              <span className="text-xs font-bold text-[var(--mdk-accent)]">
                ابدأ اللعب
              </span>
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-[var(--mdk-ink)]">
                {game.title}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--mdk-ink-muted)] leading-relaxed">
                {game.subtitle}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Quick cross-world showcase of all 10 game mechanics */}
      <section className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 space-y-3">
        <h2 className="font-display text-lg font-bold text-[var(--mdk-ink)]">
          جميع أنواع الألعاب المتوفرة في مدارك (10 ألعاب)
        </h2>
        <div className="flex flex-wrap gap-2">
          {GAME_TYPES.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onStartGame(g.worlds[0], g.id)}
              className="min-h-[42px] px-3.5 rounded-xl bg-[var(--mdk-surface-soft)] hover:bg-[var(--mdk-accent-soft)] border border-[var(--mdk-border)] text-xs font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
            >
              <span>{g.emoji}</span>
              <span>{g.title}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
