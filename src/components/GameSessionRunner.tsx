import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  HelpCircle,
  Leaf,
  RotateCcw,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { ENCOURAGING_MESSAGES, GENTLE_TRY_MESSAGES } from '../data/badgesData';
import {
  generateFlashcards,
  generateMatchPairs,
  generateMemoryCards,
  generateOrderRound,
  generateQuestions,
  getGameMeta,
} from '../data/gameGenerators';
import { getWorldMeta } from '../data/worldsData';
import { useAdaptiveEngine } from '../hooks/useAdaptiveEngine';
import type {
  ChildProfile,
  GameType,
  LearningWorldId,
  SessionSummary,
} from '../types/madarek';
import { playAnimalSound, playSfx, speakArabic, stopSpeaking } from '../utils/audio';
import { FlashcardsDeck } from './FlashcardsDeck';
import { Mascot, type MascotMood } from './Mascot';
import { ShapeSvg } from './ShapeSvg';

interface GameSessionRunnerProps {
  worldId: LearningWorldId;
  gameType: GameType;
  profile: ChildProfile;
  onExit: () => void;
  onOpenBreak: () => void;
  onSkillAttempt: (
    worldId: LearningWorldId,
    skillKey: string,
    skillLabel: string,
    isCorrect: boolean,
    hintsUsed: number,
    modality: 'audio' | 'visual' | 'tactile',
    hintStage: number
  ) => void;
  onSessionComplete: (summary: SessionSummary) => void;
  onPlayAgain?: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function GameSessionRunner({
  worldId,
  gameType,
  profile,
  onExit,
  onOpenBreak,
  onSkillAttempt,
  onSessionComplete,
}: GameSessionRunnerProps) {
  const world = getWorldMeta(worldId);
  const gameMeta = getGameMeta(gameType);
  const startTimeRef = useRef(Date.now());
  const sessionLoggedRef = useRef(false);

  const [roundKey, setRoundKey] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [maxHintStage, setMaxHintStage] = useState(1);
  const [totalHintsSession, setTotalHintsSession] = useState(0);
  const [finished, setFinished] = useState(false);
  const [durationSec, setDurationSec] = useState(0);

  // Flashcards delegate directly
  if (gameType === 'flashcards') {
    const cards = generateFlashcards(worldId);
    return (
      <div className="space-y-5 pb-8">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] px-4 rounded-xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] text-sm font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowRight size={17} />
            <span>رجوع</span>
          </button>
          <span className="text-sm font-bold text-[var(--mdk-ink)]">
            {world.emoji} {world.title} · اقلب واكتشف
          </span>
        </div>
        <FlashcardsDeck cards={cards} profile={profile} />
      </div>
    );
  }

  const finishSession = (finalCorrect: number, finalWrong: number, totalQ: number) => {
    if (sessionLoggedRef.current) return;
    sessionLoggedRef.current = true;
    const elapsed = Math.max(5, Math.round((Date.now() - startTimeRef.current) / 1000));
    setDurationSec(elapsed);
    setFinished(true);
    // Reward effort and continuation — never zero stars!
    const starsEarned = Math.max(2, finalCorrect + 2);
    playSfx('complete', profile.soundEffects, profile.sensoryFlags.loudSounds);
    speakArabic('أحسنت يا بطل! انتهت رحلة التعلم بنجاح.', {
      enabled: profile.voiceEnabled,
      rate: profile.speechRate,
    });
    onSessionComplete({
      id: `sess-${Date.now()}`,
      dateIso: new Date().toISOString(),
      worldId,
      gameType,
      gameTitle: `${gameMeta.title} - ${world.title}`,
      totalQuestions: totalQ,
      correctCount: finalCorrect,
      wrongCount: finalWrong,
      durationSec: elapsed,
      hintsTriggered: totalHintsSession,
      maxHintStage,
      starsEarned,
    });
  };

  const restartGame = () => {
    sessionLoggedRef.current = false;
    startTimeRef.current = Date.now();
    setCorrectCount(0);
    setWrongCount(0);
    setMaxHintStage(1);
    setTotalHintsSession(0);
    setFinished(false);
    setRoundKey((k) => k + 1);
  };

  // Summary screen (closely inspired by the attached Madarek summary screenshot!)
  if (finished) {
    const starsEarned = Math.max(2, correctCount + 2);
    const totalQ = Math.max(1, correctCount + wrongCount);
    return (
      <div className="max-w-xl mx-auto py-4 pb-10 space-y-6 text-center animate-soft-pop">
        <div className="flex flex-col items-center gap-3">
          <div className="w-20 h-20 rounded-full bg-[#EEF4EF] border-4 border-[#95B89E] flex items-center justify-center">
            <Check size={40} className="text-[#4F7E5B]" strokeWidth={3} />
          </div>
          <Mascot id={profile.mascot} mood="celebrating" size={88} />
          <h1 className="font-display text-3xl font-extrabold text-[var(--mdk-ink)]">
            أحسنت! انتهت رحلة التعلم
          </h1>
          <p className="text-sm text-[var(--mdk-ink-muted)]">
            إليك ملخص أدائك الجميل في «{gameMeta.title}» — كل محاولة تجعلك أقوى!
          </p>
        </div>

        {/* 4 Summary Tiles matching attached screenshot */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-[#EEF4EF] flex items-center justify-center mx-auto">
              <Check size={22} className="text-[#4F7E5B]" />
            </div>
            <div className="font-display text-3xl font-extrabold text-[var(--mdk-ink)] tabular-nums">
              {correctCount}
            </div>
            <div className="text-xs text-[var(--mdk-ink-muted)]">الإجابات الصحيحة</div>
          </div>

          <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-[#FBF0F0] flex items-center justify-center mx-auto">
              <X size={22} className="text-[#C86D6D]" />
            </div>
            <div className="font-display text-3xl font-extrabold text-[var(--mdk-ink)] tabular-nums">
              {wrongCount}
            </div>
            <div className="text-xs text-[var(--mdk-ink-muted)]">محاولات للتعلم</div>
          </div>

          <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-[#EDF4F8] flex items-center justify-center mx-auto">
              <Star size={22} className="text-[#D9A036] fill-[#D9A036]" />
            </div>
            <div className="font-display text-3xl font-extrabold text-[var(--mdk-ink)] tabular-nums">
              +{starsEarned}
            </div>
            <div className="text-xs text-[var(--mdk-ink-muted)]">نجوم مكتسبة</div>
          </div>

          <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-[#FBF6E6] flex items-center justify-center mx-auto">
              <Clock size={22} className="text-[#C9962B]" />
            </div>
            <div className="font-display text-3xl font-extrabold text-[var(--mdk-ink)] tabular-nums">
              {formatDuration(durationSec)}
            </div>
            <div className="text-xs text-[var(--mdk-ink-muted)]">الوقت المستغرق</div>
          </div>
        </div>

        <p className="text-xs text-[var(--mdk-ink-muted)]">
          الأنشطة المكتملة: {totalQ} محاولة · التلميح الأقصى المستخدم: مرحلة {maxHintStage} من 5
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={restartGame}
            className="min-h-[52px] px-7 rounded-2xl bg-[var(--mdk-accent)] hover:bg-[var(--mdk-accent-hover)] text-white font-bold text-base flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw size={18} />
            <span>العب مرة أخرى</span>
          </button>

          <button
            type="button"
            onClick={onExit}
            className="min-h-[52px] px-7 rounded-2xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] text-[var(--mdk-ink)] font-bold text-base cursor-pointer"
          >
            العودة للقائمة
          </button>
        </div>
      </div>
    );
  }

  // Route to specialized interactive game engine
  if (gameType === 'match' || gameType === 'wordPicture') {
    return (
      <MatchGameView
        key={roundKey}
        worldId={worldId}
        title={gameMeta.title}
        profile={profile}
        onExit={onExit}
        onOpenBreak={onOpenBreak}
        onResult={(ok) => {
          if (ok) setCorrectCount((c) => c + 1);
          else setWrongCount((w) => w + 1);
          onSkillAttempt(worldId, `${worldId}_match`, `مطابقة ${world.title}`, ok, 0, 'tactile', 1);
        }}
        onDone={(c, w) => finishSession(c, w, 4)}
      />
    );
  }

  if (gameType === 'order') {
    return (
      <OrderGameView
        key={roundKey}
        worldId={worldId}
        profile={profile}
        onExit={onExit}
        onOpenBreak={onOpenBreak}
        onDone={(c, w) => {
          setCorrectCount(c);
          setWrongCount(w);
          onSkillAttempt(worldId, `${worldId}_order`, `ترتيب ${world.title}`, w === 0, 0, 'tactile', 1);
          finishSession(c, w, 4);
        }}
      />
    );
  }

  if (gameType === 'memory') {
    return (
      <MemoryGameView
        key={roundKey}
        worldId={worldId}
        profile={profile}
        onExit={onExit}
        onOpenBreak={onOpenBreak}
        onDone={(c, w) => {
          setCorrectCount(c);
          setWrongCount(w);
          onSkillAttempt(worldId, `${worldId}_memory`, 'لعبة الذاكرة', true, 0, 'visual', 1);
          finishSession(c, w, 4);
        }}
      />
    );
  }

  // Adaptive 5-stage Quiz Engine (covers choice, listen, oddOneOut, pattern, trueFalse)
  return (
    <AdaptiveQuizView
      key={roundKey}
      worldId={worldId}
      gameType={gameType}
      profile={profile}
      onExit={onExit}
      onOpenBreak={onOpenBreak}
      onHintStageUsed={(stage) => {
        setMaxHintStage((m) => Math.max(m, stage));
        setTotalHintsSession((h) => h + 1);
      }}
      onAnswer={(skillKey, skillLabel, ok, hintStage, hintsCount) => {
        if (ok) setCorrectCount((c) => c + 1);
        else setWrongCount((w) => w + 1);
        const modality = gameType === 'listen' ? 'audio' : 'visual';
        onSkillAttempt(worldId, skillKey, skillLabel, ok, hintsCount, modality, hintStage);
      }}
      onDone={(c, w, total) => finishSession(c, w, total)}
    />
  );
}

// =========================================================
// 1. ADAPTIVE 5-STAGE QUIZ VIEW
// =========================================================
function AdaptiveQuizView({
  worldId,
  gameType,
  profile,
  onExit,
  onOpenBreak,
  onHintStageUsed,
  onAnswer,
  onDone,
}: {
  worldId: LearningWorldId;
  gameType: GameType;
  profile: ChildProfile;
  onExit: () => void;
  onOpenBreak: () => void;
  onHintStageUsed: (stage: number) => void;
  onAnswer: (skillKey: string, skillLabel: string, ok: boolean, hintStage: number, hintsCount: number) => void;
  onDone: (correct: number, wrong: number, total: number) => void;
}) {
  const questions = useMemo(() => generateQuestions(worldId, gameType, 5), [worldId, gameType]);
  const [qIdx, setQIdx] = useState(0);
  const [feedback, setFeedback] = useState<{ kind: 'correct' | 'gentle'; text: string } | null>(null);
  const [answered, setAnswered] = useState(false);
  const [localCorrect, setLocalCorrect] = useState(0);
  const [localWrong, setLocalWrong] = useState(0);
  const [selectedWrongIds, setSelectedWrongIds] = useState<string[]>([]);

  const q = questions[qIdx];

  const adaptive = useAdaptiveEngine({
    enabled: profile.adaptiveEnabled,
    responsePace: profile.responsePace,
    questionKey: q?.id || String(qIdx),
    isPaused: false,
    isAnswered: answered,
    onAutoAdvanceStage: (newStage) => {
      onHintStageUsed(newStage);
      playSfx('hint', profile.soundEffects, profile.sensoryFlags.loudSounds);
      if (newStage === 2 && q) {
        speakArabic(q.hint.simplerText, {
          enabled: profile.voiceEnabled,
          rate: profile.speechRate,
          slower: true,
        });
      }
      if (newStage === 3 && q) {
        speakArabic(q.hint.visualClue, {
          enabled: profile.voiceEnabled,
          rate: profile.speechRate,
          slower: true,
        });
      }
    },
  });

  // Read question aloud gently when it appears
  useEffect(() => {
    if (!q) return;
    setSelectedWrongIds([]);
    setFeedback(null);
    setAnswered(false);
    if (profile.voiceEnabled) {
      speakArabic(q.audioText, { enabled: true, rate: profile.speechRate });
    }
    if (q.animalSoundId) {
      window.setTimeout(() => {
        playAnimalSound(q.animalSoundId!, profile.soundEffects, profile.sensoryFlags.loudSounds);
      }, 650);
    }
    return () => stopSpeaking();
  }, [q?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Stage 4 eliminates distractor choices down to 2 clear choices!
  const visibleOptions = useMemo(() => {
    if (!q) return [];
    if (adaptive.stage < 4 || q.options.length <= 2) return q.options;
    const correct = q.options.find((o) => o.isCorrect);
    const firstWrong = q.options.find((o) => !o.isCorrect);
    return q.options.filter((o) => o.id === correct?.id || o.id === firstWrong?.id);
  }, [adaptive.stage, q]);

  if (!q) return null;

  const handleSelect = (optId: string, isCorrect: boolean) => {
    if (answered) return;
    if (isCorrect) {
      const msg = ENCOURAGING_MESSAGES[Math.floor(Math.random() * ENCOURAGING_MESSAGES.length)];
      setAnswered(true);
      setFeedback({ kind: 'correct', text: msg });
      setLocalCorrect((c) => c + 1);
      playSfx('correct', profile.soundEffects, profile.sensoryFlags.loudSounds);
      speakArabic(msg, { enabled: profile.voiceEnabled, rate: profile.speechRate });
      onAnswer(q.skillKey, q.skillLabel, true, adaptive.stage, adaptive.hintsRequested);

      window.setTimeout(() => {
        if (qIdx + 1 >= questions.length) {
          onDone(localCorrect + 1, localWrong, questions.length);
        } else {
          setQIdx((i) => i + 1);
        }
      }, 1350);
    } else {
      const msg = GENTLE_TRY_MESSAGES[Math.floor(Math.random() * GENTLE_TRY_MESSAGES.length)];
      setSelectedWrongIds((prev) => (prev.includes(optId) ? prev : [...prev, optId]));
      setFeedback({ kind: 'gentle', text: msg });
      setLocalWrong((w) => w + 1);
      playSfx('gentleTry', profile.soundEffects, profile.sensoryFlags.loudSounds);
      speakArabic(msg, { enabled: profile.voiceEnabled, rate: profile.speechRate, slower: true });
      adaptive.recordWrongAttempt();
      onHintStageUsed(Math.min(5, adaptive.stage + 1));
      onAnswer(q.skillKey, q.skillLabel, false, adaptive.stage, adaptive.hintsRequested);
    }
  };

  const mascotMood: MascotMood =
    feedback?.kind === 'correct'
      ? 'celebrating'
      : adaptive.stage >= 3
        ? 'encouraging'
        : feedback?.kind === 'gentle'
          ? 'thinking'
          : 'happy';

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10">
      {/* Top Progress Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] px-4 rounded-xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] text-sm font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowRight size={17} />
          <span>خروج</span>
        </button>

        <div className="flex-1 max-w-xs h-3 rounded-full bg-[var(--mdk-surface-soft)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--mdk-accent)] transition-all"
            style={{ width: `${((qIdx + 1) / questions.length) * 100}%` }}
          />
        </div>

        <span className="text-sm font-bold text-[var(--mdk-ink)] tabular-nums">
          {qIdx + 1} / {questions.length}
        </span>
      </div>

      {/* Main Question Card */}
      <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-7 space-y-6">
        {/* Companion Mascot + Adaptive Stage Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--mdk-border)]">
          <div className="flex items-center gap-3">
            <Mascot id={profile.mascot} mood={mascotMood} size={58} />
            <div className="space-y-0.5">
              <div className="text-xs font-medium text-[var(--mdk-accent)]">
                {q.skillLabel} · مرحلة المساعدة {adaptive.stage} من 5
              </div>
              <div className="text-sm font-bold text-[var(--mdk-ink)]">
                {adaptive.stage === 1
                  ? 'خذ وقتك واستمع جيداً للسؤال'
                  : adaptive.stageMeta.description}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                speakArabic(adaptive.stage >= 2 ? q.hint.simplerText : q.audioText, {
                  enabled: true,
                  rate: profile.speechRate,
                  slower: adaptive.stage >= 2,
                })
              }
              className="min-h-[44px] px-3.5 rounded-xl bg-[var(--mdk-sky-soft)] border border-[var(--mdk-sky-border)] text-xs font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 size={16} />
              <span>{adaptive.stage >= 2 ? 'استمع ببطء' : 'استمع'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                adaptive.requestNextHint();
                const nextS = Math.min(5, adaptive.stage + 1);
                onHintStageUsed(nextS);
                playSfx('hint', profile.soundEffects, profile.sensoryFlags.loudSounds);
                const textToSpeak =
                  nextS === 2
                    ? q.hint.simplerText
                    : nextS === 3
                      ? q.hint.visualClue
                      : nextS === 4
                        ? 'قلّلتُ لك الاختيارات لتسهل عليك الإجابة!'
                        : q.hint.workedExample;
                speakArabic(textToSpeak, { enabled: true, rate: profile.speechRate, slower: true });
              }}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#FBF6E6] border border-[#E8D8A9] text-xs font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle size={16} className="text-[#C9962B]" />
              <span>مساعدة</span>
            </button>

            <button
              type="button"
              onClick={onOpenBreak}
              className="min-h-[44px] px-3 rounded-xl bg-[var(--mdk-surface-soft)] text-[var(--mdk-ink-muted)] cursor-pointer"
              title="استراحة قصيرة"
              aria-label="استراحة قصيرة"
            >
              <Leaf size={16} />
            </button>
          </div>
        </div>

        {/* Prompt + Visual Stage */}
        <div className="text-center space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--mdk-ink)] leading-snug">
            {adaptive.stage >= 2 ? q.hint.simplerText : q.prompt}
          </h2>

          {q.displayShapeId && (
            <div className="flex justify-center py-2">
              <ShapeSvg shapeId={q.displayShapeId} fill={q.displayColorHex || '#5E7F69'} size={118} />
            </div>
          )}

          {!q.displayShapeId && q.displaySymbol && (
            <div className="text-5xl sm:text-6xl leading-relaxed tracking-wide py-2 select-none">
              {q.displaySymbol}
            </div>
          )}

          {q.displaySubtext && (
            <p className="text-sm text-[var(--mdk-ink-muted)]">{q.displaySubtext}</p>
          )}

          {q.animalSoundId && (
            <button
              type="button"
              onClick={() => playAnimalSound(q.animalSoundId!, true, profile.sensoryFlags.loudSounds)}
              className="min-h-[48px] px-6 rounded-2xl bg-[#F4F2FA] border border-[#D9D2EC] text-sm font-bold text-[var(--mdk-ink)] cursor-pointer"
            >
              🔊 سماع صوت الحيوان
            </button>
          )}
        </div>

        {/* Adaptive Hint Box (Stages 3, 4, 5) */}
        {adaptive.stage >= 3 && (
          <div className="rounded-2xl bg-[#FBF6E6] border border-[#E8D8A9] p-4 space-y-2 text-center animate-soft-pop">
            <div className="text-xs font-bold text-[#9C721D]">
              {adaptive.stage === 5 ? 'مثال محلول لك' : 'تلميح لطيف ليساعدك'}
            </div>
            <p className="text-sm font-medium text-[var(--mdk-ink)]">
              {adaptive.stage === 5 ? q.hint.workedExample : q.hint.visualClue}
            </p>
            {q.hint.visualDots && (
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {Array.from({ length: q.hint.visualDots }).map((_, i) => (
                  <span
                    key={i}
                    className="w-7 h-7 rounded-full bg-[var(--mdk-accent)] text-white text-xs font-bold flex items-center justify-center tabular-nums"
                  >
                    {i + 1}
                  </span>
                ))}
              </div>
            )}
            {adaptive.stage === 4 && (
              <p className="text-xs text-[var(--mdk-ink-muted)]">
                تم تقليل الاختيارات إلى خيارين لتسهيل التركيز.
              </p>
            )}
          </div>
        )}

        {/* Answer Options Grid */}
        <div
          className={`grid gap-3 ${
            visibleOptions.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2'
          }`}
        >
          {visibleOptions.map((opt) => {
            const wasWrong = selectedWrongIds.includes(opt.id);
            const showHighlight = adaptive.stage === 5 && opt.isCorrect;
            const showCorrect = answered && opt.isCorrect;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={answered}
                onClick={() => handleSelect(opt.id, opt.isCorrect)}
                className={`min-h-[82px] px-4 py-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition cursor-pointer active:scale-[0.98] ${
                  showCorrect
                    ? 'bg-[#EEF4EF] border-[#4F7E5B] text-[#1D3557]'
                    : showHighlight
                      ? 'bg-[#FBF6E6] border-[#D9A036] text-[#1D3557]'
                      : wasWrong
                        ? 'bg-[#FBF0F0] border-[#E0B6B6] text-[var(--mdk-ink-muted)] opacity-65'
                        : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] hover:border-[var(--mdk-accent)] hover:bg-[var(--mdk-accent-soft)] text-[var(--mdk-ink)]'
                }`}
              >
                {opt.shapeId && (
                  <ShapeSvg shapeId={opt.shapeId} fill={opt.colorHex || '#5E7F69'} size={54} />
                )}
                {opt.colorHex && !opt.shapeId && (
                  <span
                    className="w-12 h-12 rounded-2xl border border-black/15"
                    style={{ backgroundColor: opt.colorHex }}
                  />
                )}
                {opt.visual && !opt.shapeId && (
                  <span className="text-3xl leading-none">{opt.visual}</span>
                )}
                <span className="font-display text-2xl sm:text-3xl font-extrabold">
                  {opt.label}
                </span>
                {opt.sublabel && (
                  <span className="text-xs text-[var(--mdk-ink-muted)]">{opt.sublabel}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Gentle Feedback Message */}
        {feedback && (
          <div
            className={`rounded-2xl p-4 text-center text-base font-bold animate-soft-pop ${
              feedback.kind === 'correct'
                ? 'bg-[#EEF4EF] text-[#376143] border border-[#C7D9CD]'
                : 'bg-[#FDF2EB] text-[#8C522E] border border-[#ECD7C6]'
            }`}
          >
            {feedback.text}
          </div>
        )}
      </div>
    </div>
  );
}

// =========================================================
// 2. MATCH / DRAG-AND-DROP GAME VIEW (Touch + Drag friendly!)
// =========================================================
function MatchGameView({
  worldId,
  title,
  profile,
  onExit,
  onOpenBreak,
  onResult,
  onDone,
}: {
  worldId: LearningWorldId;
  title: string;
  profile: ChildProfile;
  onExit: () => void;
  onOpenBreak: () => void;
  onResult: (ok: boolean) => void;
  onDone: (correct: number, wrong: number) => void;
}) {
  const pairs = useMemo(() => generateMatchPairs(worldId), [worldId]);
  const rightOrder = useMemo(() => [...pairs].sort(() => Math.random() - 0.5), [pairs]);

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [message, setMessage] = useState('المس عنصراً من اليمين ثم طابقه مع ما يناسبه في اليسار (أو اسحب وأفلت).');

  const tryMatch = (leftId: string, rightId: string) => {
    if (matchedIds.includes(rightId)) return;
    if (leftId === rightId) {
      const pair = pairs.find((p) => p.id === leftId);
      const nextMatched = [...matchedIds, leftId];
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      setCorrect((c) => c + 1);
      onResult(true);
      playSfx('correct', profile.soundEffects, profile.sensoryFlags.loudSounds);
      speakArabic(pair ? `ممتاز! ${pair.audioText}` : 'أحسنت!', {
        enabled: profile.voiceEnabled,
        rate: profile.speechRate,
      });
      setMessage('رائع جداً! مطابقة صحيحة.');
      if (nextMatched.length === pairs.length) {
        window.setTimeout(() => onDone(correct + 1, wrong), 900);
      }
    } else {
      setWrong((w) => w + 1);
      onResult(false);
      playSfx('gentleTry', profile.soundEffects, profile.sensoryFlags.loudSounds);
      setMessage('محاولة جميلة! جرّب عنصراً آخر.');
      setSelectedLeft(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] px-4 rounded-xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] text-sm font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowRight size={17} />
          <span>خروج</span>
        </button>
        <span className="font-display font-bold text-[var(--mdk-ink)]">{title}</span>
        <button
          type="button"
          onClick={onOpenBreak}
          className="min-h-[44px] px-3 rounded-xl bg-[var(--mdk-surface-soft)] text-[var(--mdk-ink-muted)] cursor-pointer"
          aria-label="استراحة"
        >
          <Leaf size={17} />
        </button>
      </div>

      <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-7 space-y-5">
        <div className="text-center space-y-1">
          <p className="text-sm font-bold text-[var(--mdk-accent)]">{message}</p>
          <p className="text-xs text-[var(--mdk-ink-muted)] tabular-nums">
            تم مطابقة {matchedIds.length} من {pairs.length}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-6">
          {/* Right column (RTL first) */}
          <div className="space-y-3">
            {pairs.map((p) => {
              const done = matchedIds.includes(p.id);
              const active = selectedLeft === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  draggable={!done}
                  onDragStart={() => setSelectedLeft(p.id)}
                  disabled={done}
                  onClick={() => {
                    setSelectedLeft(p.id);
                    playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
                    speakArabic(p.leftLabel || p.audioText, { enabled: profile.voiceEnabled, rate: profile.speechRate });
                  }}
                  className={`w-full min-h-[76px] p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                    done
                      ? 'bg-[#EEF4EF] border-[#95B89E] opacity-60'
                      : active
                        ? 'bg-[#FBF6E6] border-[#D9A036] scale-[1.02]'
                        : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] hover:border-[var(--mdk-accent)]'
                  }`}
                >
                  {p.leftShapeId && <ShapeSvg shapeId={p.leftShapeId} fill={p.leftColorHex || '#5E7F69'} size={44} />}
                  {p.leftColorHex && !p.leftShapeId && (
                    <span className="w-8 h-8 rounded-full border border-black/15" style={{ backgroundColor: p.leftColorHex }} />
                  )}
                  {p.leftVisual && <span className="text-3xl">{p.leftVisual}</span>}
                  {p.leftLabel && <span className="font-display text-2xl font-extrabold text-[var(--mdk-ink)]">{p.leftLabel}</span>}
                </button>
              );
            })}
          </div>

          {/* Left column (RTL second) */}
          <div className="space-y-3">
            {rightOrder.map((p) => {
              const done = matchedIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={done}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (selectedLeft) tryMatch(selectedLeft, p.id);
                  }}
                  onClick={() => {
                    if (selectedLeft) {
                      tryMatch(selectedLeft, p.id);
                    } else {
                      speakArabic(p.rightLabel, { enabled: profile.voiceEnabled, rate: profile.speechRate });
                    }
                  }}
                  className={`w-full min-h-[76px] p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                    done
                      ? 'bg-[#EEF4EF] border-[#95B89E] opacity-60'
                      : selectedLeft
                        ? 'bg-[#EDF4F8] border-[#C9DCE7] hover:border-[var(--mdk-accent)]'
                        : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)]'
                  }`}
                >
                  {p.rightVisual && <span className="text-2xl">{p.rightVisual}</span>}
                  <span className="font-display text-lg font-bold text-[var(--mdk-ink)]">{p.rightLabel}</span>
                  {p.rightSublabel && <span className="text-[11px] text-[var(--mdk-ink-muted)]">{p.rightSublabel}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================
// 3. ORDER / SEQUENCE GAME VIEW
// =========================================================
function OrderGameView({
  worldId,
  profile,
  onExit,
  onOpenBreak,
  onDone,
}: {
  worldId: LearningWorldId;
  profile: ChildProfile;
  onExit: () => void;
  onOpenBreak: () => void;
  onDone: (correct: number, wrong: number) => void;
}) {
  const round = useMemo(() => generateOrderRound(worldId), [worldId]);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [wrong, setWrong] = useState(0);
  const [msg, setMsg] = useState(round.instruction);

  const handlePick = (item: (typeof round.items)[number]) => {
    if (pickedIds.includes(item.id)) return;
    if (item.orderIndex === pickedIds.length) {
      const next = [...pickedIds, item.id];
      setPickedIds(next);
      playSfx('correct', profile.soundEffects, profile.sensoryFlags.loudSounds);
      speakArabic(item.audioText, { enabled: profile.voiceEnabled, rate: profile.speechRate });
      setMsg('أحسنت! هذا الترتيب صحيح، أكمل البقية.');
      if (next.length === round.items.length) {
        window.setTimeout(() => onDone(round.items.length, wrong), 900);
      }
    } else {
      setWrong((w) => w + 1);
      playSfx('gentleTry', profile.soundEffects, profile.sensoryFlags.loudSounds);
      setMsg('قريب جداً! حاول اختيار العنصر الأصغر أو الأول في الترتيب.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] px-4 rounded-xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] text-sm font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowRight size={17} />
          <span>خروج</span>
        </button>
        <span className="font-display font-bold text-[var(--mdk-ink)]">{round.title}</span>
        <button
          type="button"
          onClick={onOpenBreak}
          className="min-h-[44px] px-3 rounded-xl bg-[var(--mdk-surface-soft)] text-[var(--mdk-ink-muted)] cursor-pointer"
        >
          <Leaf size={17} />
        </button>
      </div>

      <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-6 space-y-6 text-center">
        <h2 className="font-display text-2xl font-bold text-[var(--mdk-ink)]">{round.title}</h2>
        <p className="text-sm font-medium text-[var(--mdk-accent)]">{msg}</p>

        {/* Built sequence slots */}
        <div className="flex flex-wrap items-center justify-center gap-3 min-h-[76px] p-3 rounded-2xl bg-[var(--mdk-surface-soft)]">
          {round.items.map((_, slotIdx) => {
            const picked = round.items.find((it) => it.id === pickedIds[slotIdx]);
            return (
              <div
                key={slotIdx}
                className={`w-24 h-20 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 ${
                  picked
                    ? 'bg-[#EEF4EF] border-[#5E7F69] text-[var(--mdk-ink)]'
                    : 'bg-white border-dashed border-[var(--mdk-border)] text-[var(--mdk-ink-muted)]'
                }`}
              >
                {picked ? (
                  <>
                    {picked.visual && <span className="text-2xl">{picked.visual}</span>}
                    <span className="text-sm font-bold">{picked.label}</span>
                  </>
                ) : (
                  <span className="font-display text-xl font-bold tabular-nums">{slotIdx + 1}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Choices */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {round.items.map((item) => {
            const used = pickedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                disabled={used}
                onClick={() => handlePick(item)}
                className={`min-h-[96px] p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                  used
                    ? 'opacity-30 border-[var(--mdk-border)] bg-[var(--mdk-surface-soft)]'
                    : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] hover:border-[var(--mdk-accent)] hover:bg-[#EDF4F8]'
                }`}
              >
                {item.visual && <span className="text-3xl">{item.visual}</span>}
                <span className="font-display text-xl font-bold text-[var(--mdk-ink)]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// =========================================================
// 4. MEMORY PAIRS GAME VIEW
// =========================================================
function MemoryGameView({
  worldId,
  profile,
  onExit,
  onOpenBreak,
  onDone,
}: {
  worldId: LearningWorldId;
  profile: ChildProfile;
  onExit: () => void;
  onOpenBreak: () => void;
  onDone: (correct: number, wrong: number) => void;
}) {
  const deck = useMemo(() => generateMemoryCards(worldId), [worldId]);
  const [flippedIdx, setFlippedIdx] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [tries, setTries] = useState(0);
  const [lock, setLock] = useState(false);

  const handleCard = (i: number) => {
    if (lock || flippedIdx.includes(i) || matchedPairs.includes(deck[i].pairId)) return;
    playSfx('flip', profile.soundEffects, profile.sensoryFlags.loudSounds);
    speakArabic(deck[i].audioText, { enabled: profile.voiceEnabled, rate: profile.speechRate });

    const next = [...flippedIdx, i];
    setFlippedIdx(next);

    if (next.length === 2) {
      setTries((t) => t + 1);
      const [a, b] = next;
      if (deck[a].pairId === deck[b].pairId) {
        const nextMatched = [...matchedPairs, deck[a].pairId];
        setMatchedPairs(nextMatched);
        setFlippedIdx([]);
        playSfx('correct', profile.soundEffects, profile.sensoryFlags.loudSounds);
        if (nextMatched.length === deck.length / 2) {
          window.setTimeout(() => onDone(nextMatched.length, Math.max(0, tries + 1 - nextMatched.length)), 900);
        }
      } else {
        setLock(true);
        window.setTimeout(() => {
          setFlippedIdx([]);
          setLock(false);
        }, 900);
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] px-4 rounded-xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] text-sm font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowRight size={17} />
          <span>خروج</span>
        </button>
        <span className="font-display font-bold text-[var(--mdk-ink)]">لعبة الذاكرة</span>
        <button
          type="button"
          onClick={onOpenBreak}
          className="min-h-[44px] px-3 rounded-xl bg-[var(--mdk-surface-soft)] text-[var(--mdk-ink-muted)] cursor-pointer"
        >
          <Leaf size={17} />
        </button>
      </div>

      <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-7 space-y-5 text-center">
        <p className="text-sm text-[var(--mdk-ink-muted)] tabular-nums">
          الأزواج المتطابقة: {matchedPairs.length} / {deck.length / 2} · المحاولات: {tries}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {deck.map((card, i) => {
            const isMatched = matchedPairs.includes(card.pairId);
            const isOpen = flippedIdx.includes(i) || isMatched;
            return (
              <button
                key={`${card.pairId}-${i}`}
                type="button"
                onClick={() => handleCard(i)}
                className={`h-28 sm:h-32 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                  isMatched
                    ? 'bg-[#EEF4EF] border-[#95B89E]'
                    : isOpen
                      ? 'bg-[#FBF6E6] border-[#D9A036]'
                      : 'bg-[var(--mdk-accent-soft)] border-[var(--mdk-sage-border)] hover:opacity-90'
                }`}
              >
                {isOpen ? (
                  <>
                    <span className="text-4xl leading-none">{card.visual}</span>
                    <span className="font-display text-sm font-bold text-[var(--mdk-ink)]">
                      {card.label}
                    </span>
                  </>
                ) : (
                  <span className="text-3xl font-display font-bold text-[var(--mdk-accent)]">
                    ؟
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
