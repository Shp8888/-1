import { useState } from 'react';
import { ArrowRight, Play, Volume2 } from 'lucide-react';
import { generateFlashcards, getGameMeta } from '../data/gameGenerators';
import {
  ANIMALS_DATA,
  ARABIC_LETTERS,
  getWorldMeta,
  numberToArabicWord,
  SCIENCE_TOPICS,
  SIMILAR_LETTER_SETS,
  type AnimalHabitat,
} from '../data/worldsData';
import type { ChildProfile, GameType, LearningWorldId } from '../types/madarek';
import { playAnimalSound, playSfx, speakArabic } from '../utils/audio';
import { FlashcardsDeck } from './FlashcardsDeck';
import { InteractiveColoringPad } from './InteractiveColoringPad';
import { InteractiveScienceLab } from './InteractiveScienceLab';

interface WorldDetailScreenProps {
  worldId: LearningWorldId;
  profile: ChildProfile;
  progress: number;
  onBack: () => void;
  onStartGame: (worldId: LearningWorldId, gameType: GameType) => void;
  onExperimentComplete: () => void;
  onColoringComplete: () => void;
}

type WorldTab = 'explore' | 'flashcards' | 'games' | 'lab';

export function WorldDetailScreen({
  worldId,
  profile,
  progress,
  onBack,
  onStartGame,
  onExperimentComplete,
  onColoringComplete,
}: WorldDetailScreenProps) {
  const world = getWorldMeta(worldId);
  const [tab, setTab] = useState<WorldTab>('explore');
  const [selectedLetter, setSelectedLetter] = useState(ARABIC_LETTERS[0]);
  const [numberGroup, setNumberGroup] = useState<'0-20' | '21-50' | '51-100'>('0-20');
  const [animalFilter, setAnimalFilter] = useState<'all' | AnimalHabitat>('all');
  const [activeSciTopic, setActiveSciTopic] = useState(SCIENCE_TOPICS[0]);

  const flashcards = generateFlashcards(worldId);

  const tabs: { id: WorldTab; label: string }[] = [
    { id: 'explore', label: 'استكشف' },
    { id: 'flashcards', label: 'اقلب واكتشف' },
    { id: 'games', label: 'الألعاب' },
  ];
  if (worldId === 'science') tabs.push({ id: 'lab', label: 'تجارب علمية' });
  if (worldId === 'colors') tabs.push({ id: 'lab', label: 'لوحة التلوين' });

  const numberStart = numberGroup === '0-20' ? 0 : numberGroup === '21-50' ? 21 : 51;
  const numberEnd = numberGroup === '0-20' ? 20 : numberGroup === '21-50' ? 50 : 100;
  const numbersRange = Array.from({ length: numberEnd - numberStart + 1 }, (_, i) => numberStart + i);

  const filteredAnimals =
    animalFilter === 'all' ? ANIMALS_DATA : ANIMALS_DATA.filter((a) => a.habitat === animalFilter);

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className={`rounded-3xl ${world.bgClass} border ${world.borderClass} p-5 sm:p-6 space-y-4`}>
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-4 rounded-xl bg-white/80 border border-[var(--mdk-border)] text-sm font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowRight size={17} />
            <span>العوالم</span>
          </button>

          <span className="text-sm font-bold text-[var(--mdk-ink)] tabular-nums">
            التقدم: {progress}%
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-right">
          <div className="w-18 h-18 rounded-2xl bg-white/85 flex items-center justify-center text-5xl shrink-0">
            {world.emoji}
          </div>
          <div className="space-y-1 flex-1">
            <h1 className="font-display text-3xl font-extrabold text-[var(--mdk-ink)]">
              {world.title}
            </h1>
            <p className="text-sm text-[var(--mdk-ink-muted)]">{world.description}</p>
          </div>
          <button
            type="button"
            onClick={() => onStartGame(worldId, 'choice')}
            className="min-h-[50px] px-6 rounded-2xl bg-[var(--mdk-accent)] hover:bg-[var(--mdk-accent-hover)] text-white font-bold text-sm flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Play size={17} className="fill-white" />
            <span>ابدأ تحدي سريع</span>
          </button>
        </div>

        {/* Sub-navigation tabs */}
        <div className="flex flex-wrap gap-2 pt-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
              }}
              className={`min-h-[44px] px-5 rounded-2xl text-sm font-bold transition cursor-pointer ${
                tab === t.id
                  ? 'bg-[var(--mdk-ink)] text-white'
                  : 'bg-white/75 text-[var(--mdk-ink)] hover:bg-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content: Flashcards */}
      {tab === 'flashcards' && (
        <FlashcardsDeck cards={flashcards} profile={profile} title={`بطاقات ${world.title}`} />
      )}

      {/* Tab Content: Games */}
      {tab === 'games' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {world.recommendedGames.map((gt) => {
            const meta = getGameMeta(gt);
            return (
              <button
                key={gt}
                type="button"
                onClick={() => {
                  if (gt === 'flashcards') {
                    setTab('flashcards');
                  } else {
                    onStartGame(worldId, gt);
                  }
                }}
                className={`rounded-3xl ${meta.bgClass} border ${meta.borderClass} p-5 text-right space-y-2 hover:opacity-95 active:scale-[0.99] transition cursor-pointer`}
              >
                <span className="text-4xl leading-none">{meta.emoji}</span>
                <h3 className="font-display text-lg font-bold text-[var(--mdk-ink)]">
                  {meta.title}
                </h3>
                <p className="text-xs text-[var(--mdk-ink-muted)]">{meta.subtitle}</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Tab Content: Special Interactive Lab */}
      {tab === 'lab' && worldId === 'science' && (
        <InteractiveScienceLab profile={profile} onCompleteExperiment={onExperimentComplete} />
      )}
      {tab === 'lab' && worldId === 'colors' && (
        <InteractiveColoringPad profile={profile} onSaveColoring={onColoringComplete} />
      )}

      {/* Tab Content: Explore */}
      {tab === 'explore' && worldId === 'letters' && (
        <div className="space-y-6">
          {/* Active letter spotlight */}
          <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="w-32 h-32 rounded-3xl bg-[#FDF2EB] border-2 border-[#ECD7C6] flex items-center justify-center font-display text-7xl font-extrabold text-[var(--mdk-ink)] shrink-0">
              {selectedLetter.letter}
            </div>
            <div className="flex-1 text-center sm:text-right space-y-2">
              <div className="text-3xl">{selectedLetter.wordEmoji}</div>
              <h2 className="font-display text-2xl font-bold text-[var(--mdk-ink)]">
                حرف {selectedLetter.name} — {selectedLetter.word}
              </h2>
              <p className="text-sm text-[var(--mdk-ink-muted)]">
                {selectedLetter.soundCue} · حروف متشابهة الشكل: {selectedLetter.similarGroup.join(' ، ')}
              </p>
              <button
                type="button"
                onClick={() =>
                  speakArabic(`حرف ${selectedLetter.name}. ${selectedLetter.word}`, {
                    enabled: true,
                    rate: profile.speechRate,
                  })
                }
                className="min-h-[46px] px-5 rounded-2xl bg-[var(--mdk-accent)] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Volume2 size={18} />
                <span>انطق الحرف</span>
              </button>
            </div>
          </div>

          {/* All 28 Arabic Letters Grid */}
          <div className="space-y-3">
            <h3 className="font-display text-lg font-bold text-[var(--mdk-ink)]">
              لوحة الحروف العربية (28 حرفاً)
            </h3>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2.5">
              {ARABIC_LETTERS.map((item) => {
                const active = item.letter === selectedLetter.letter;
                return (
                  <button
                    key={item.letter}
                    type="button"
                    onClick={() => {
                      setSelectedLetter(item);
                      playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
                      speakArabic(`حرف ${item.name}. ${item.word}`, {
                        enabled: profile.voiceEnabled,
                        rate: profile.speechRate,
                      });
                    }}
                    className={`min-h-[60px] rounded-2xl border font-display text-2xl font-bold transition cursor-pointer ${
                      active
                        ? 'bg-[var(--mdk-accent)] border-[var(--mdk-accent)] text-white'
                        : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] text-[var(--mdk-ink)] hover:bg-[#FDF2EB]'
                    }`}
                  >
                    {item.letter}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Similar-letter discrimination helper */}
          <div className="space-y-3">
            <h3 className="font-display text-lg font-bold text-[var(--mdk-ink)]">
              تمييز الحروف المتشابهة
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SIMILAR_LETTER_SETS.map((set) => (
                <button
                  key={set.id}
                  type="button"
                  onClick={() =>
                    speakArabic(`${set.title}. ${set.tip}`, {
                      enabled: true,
                      rate: profile.speechRate,
                    })
                  }
                  className="rounded-2xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-4 text-right space-y-2 hover:bg-[#FDF2EB] cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-[var(--mdk-ink)]">{set.title}</span>
                    <span className="font-display text-xl font-extrabold text-[var(--mdk-accent)] tracking-widest">
                      {set.letters.join('  ')}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--mdk-ink-muted)] leading-relaxed">{set.tip}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'explore' && worldId === 'numbers' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['0-20', '21-50', '51-100'] as const).map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setNumberGroup(grp)}
                className={`min-h-[44px] px-5 rounded-xl border text-sm font-bold tabular-nums cursor-pointer ${
                  numberGroup === grp
                    ? 'bg-[var(--mdk-accent)] border-[var(--mdk-accent)] text-white'
                    : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] text-[var(--mdk-ink)]'
                }`}
              >
                {grp}
              </button>
            ))}
          </div>
          <p className="text-sm text-[var(--mdk-ink-muted)]">
            المس أي رقم لسماع نطقه باللغة العربية!
          </p>
          <div className="grid grid-cols-5 sm:grid-cols-7 lg:grid-cols-10 gap-2.5">
            {numbersRange.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => {
                  playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
                  speakArabic(numberToArabicWord(num), {
                    enabled: true,
                    rate: profile.speechRate,
                  });
                }}
                className="min-h-[60px] rounded-2xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] hover:bg-[#EEF4EF] hover:border-[#5E7F69] font-display text-2xl font-bold text-[var(--mdk-ink)] tabular-nums cursor-pointer transition"
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'explore' && (worldId === 'colors' || worldId === 'shapes') && (
        <FlashcardsDeck
          cards={flashcards}
          profile={profile}
          title={worldId === 'colors' ? 'اكتشف الألوان الأساسية والثانوية' : 'اكتشف الأشكال الهندسية وخصائصها'}
        />
      )}

      {tab === 'explore' && worldId === 'animals' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'الكل' },
              { id: 'domestic', label: 'أليفة' },
              { id: 'wild', label: 'برية' },
              { id: 'sea', label: 'بحرية' },
              { id: 'birds', label: 'طيور' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setAnimalFilter(f.id as 'all' | AnimalHabitat)}
                className={`min-h-[42px] px-4 rounded-xl border text-sm font-bold cursor-pointer ${
                  animalFilter === f.id
                    ? 'bg-[var(--mdk-accent)] border-[var(--mdk-accent)] text-white'
                    : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] text-[var(--mdk-ink)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAnimals.map((animal) => (
              <div
                key={animal.id}
                className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <span className="text-5xl leading-none">{animal.emoji}</span>
                  <span className="text-xs text-[var(--mdk-ink-muted)]">
                    {animal.habitatLabel}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[var(--mdk-ink)]">
                    {animal.name}
                  </h3>
                  <p className="text-xs text-[var(--mdk-ink-muted)] leading-relaxed mt-1">
                    {animal.fact}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      playAnimalSound(animal.soundId, true, profile.sensoryFlags.loudSounds)
                    }
                    className="flex-1 min-h-[44px] rounded-xl bg-[#F4F2FA] border border-[#D9D2EC] text-xs font-bold text-[var(--mdk-ink)] cursor-pointer"
                  >
                    🔊 صوت {animal.soundLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakArabic(`${animal.name}. ${animal.fact}`, {
                        enabled: true,
                        rate: profile.speechRate,
                      })
                    }
                    className="min-h-[44px] px-3 rounded-xl bg-[var(--mdk-surface-soft)] text-[var(--mdk-ink)] cursor-pointer"
                    aria-label="نطق المعلومة"
                  >
                    <Volume2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'explore' && worldId === 'science' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {SCIENCE_TOPICS.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => setActiveSciTopic(topic)}
                className={`min-h-[44px] px-4 rounded-xl border text-sm font-bold cursor-pointer ${
                  activeSciTopic.id === topic.id
                    ? 'bg-[var(--mdk-accent)] border-[var(--mdk-accent)] text-white'
                    : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] text-[var(--mdk-ink)]'
                }`}
              >
                {topic.emoji} {topic.title}
              </button>
            ))}
          </div>

          <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-[var(--mdk-ink)]">
                  {activeSciTopic.emoji} {activeSciTopic.title}
                </h2>
                <p className="text-sm text-[var(--mdk-ink-muted)]">{activeSciTopic.summary}</p>
              </div>
              <span className="text-xs text-[var(--mdk-ink-muted)] tabular-nums">
                مناسب لعمر {activeSciTopic.ageRange}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {activeSciTopic.cards.map((card, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() =>
                    speakArabic(`${card.title}. ${card.detail}`, {
                      enabled: true,
                      rate: profile.speechRate,
                    })
                  }
                  className="rounded-2xl bg-[#F1F6F0] border border-[#CADBCC] p-4 text-right space-y-2 hover:opacity-95 cursor-pointer"
                >
                  <div className="text-3xl">{card.emoji}</div>
                  <div className="font-display text-base font-bold text-[var(--mdk-ink)]">
                    {card.title}
                  </div>
                  <p className="text-xs text-[var(--mdk-ink-muted)] leading-relaxed">
                    {card.detail}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
