import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  Clock,
  HelpCircle,
  Leaf,
  RotateCcw,
  Star,
  Volume2,
} from 'lucide-react';
import type {
  ActivityPresentationMode,
  ActivityResultRecord,
  AdaptiveSwitchReason,
} from '../contracts/teamContracts';
import { numberToArabicWord } from '../data/worldsData';
import {
  evaluateAdaptiveTransition,
  formatSwitchReasonArabic,
  RESPONSE_DELAY_THRESHOLDS_SEC,
} from '../engine/adaptiveActivityEngine';
import { saveActivityResult } from '../services/activityResultService';
import type { ChildProfile } from '../types/madarek';
import { playSfx, speakArabic, stopSpeaking } from '../utils/audio';
import { Mascot, type MascotMood } from './Mascot';

interface AppleAdaptiveActivityProps {
  profile: ChildProfile;
  onExit: () => void;
  onOpenBreak: () => void;
  onResultSaved: (record: ActivityResultRecord) => void;
}

const TARGET_SEQUENCE = [4, 3, 5, 6, 4];

function AppleSvg({ size = 56, countedNumber }: { size?: number; countedNumber?: number }) {
  return (
    <div className="relative inline-flex items-center justify-center select-none">
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        {/* Stem */}
        <path
          d="M32 16 C32 10 35 6 39 6"
          stroke="#6E4F3A"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        {/* Leaf */}
        <path
          d="M33 13 C39 8 46 9 47 15 C41 18 35 16 33 13 Z"
          fill="#6FA86F"
          stroke="#437043"
          strokeWidth="1.5"
        />
        {/* Apple body */}
        <path
          d="M32 19 C22 14 10 21 11 36 C12 50 22 57 29 56 C31 55.5 32 54.5 32 54.5 C32 54.5 33 55.5 35 56 C42 57 52 50 53 36 C54 21 42 14 32 19 Z"
          fill="#D9534F"
          stroke="#9E3633"
          strokeWidth="2.5"
        />
        {/* Gentle highlight */}
        <path
          d="M20 28 C19 32 20 38 22 41"
          stroke="#F5B2AE"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
          opacity="0.85"
        />
      </svg>
      {countedNumber !== undefined && (
        <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[var(--mdk-accent)] text-white text-xs font-extrabold flex items-center justify-center border-2 border-white tabular-nums">
          {countedNumber}
        </span>
      )}
    </div>
  );
}

function generateOptions(target: number): number[] {
  const set = new Set<number>([target]);
  const candidates = [target - 1, target + 1, target + 2, target - 2, 2, 3, 4, 5, 6, 7];
  for (const c of candidates) {
    if (set.size >= 4) break;
    if (c >= 1 && c <= 9) set.add(c);
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function AppleAdaptiveActivity({
  profile,
  onExit,
  onOpenBreak,
  onResultSaved,
}: AppleAdaptiveActivityProps) {
  const [questionIdx, setQuestionIdx] = useState(0);
  const targetNumber = TARGET_SEQUENCE[questionIdx % TARGET_SEQUENCE.length];
  const options = useMemo(() => generateOptions(targetNumber), [targetNumber]);

  // Core presentation state: Screen 5 ('visual_counting') -> Screen 6 ('drag_and_drop')
  const [mode, setMode] = useState<ActivityPresentationMode>('visual_counting');
  const [modesUsed, setModesUsed] = useState<ActivityPresentationMode[]>(['visual_counting']);
  const [switchReason, setSwitchReason] = useState<AdaptiveSwitchReason>(null);
  const [switchNotice, setSwitchNotice] = useState<string | null>(null);

  // Adaptive metrics tracked per activity
  const startTimeRef = useRef<number>(Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);

  // Screen 5 interactive counting marks
  const [countedIndices, setCountedIndices] = useState<number[]>([]);
  const [wrongPickedOptions, setWrongPickedOptions] = useState<number[]>([]);

  // Screen 6 drag-and-drop basket state (extra apples provided so child chooses exact count!)
  const poolCount = Math.min(8, targetNumber + 2);
  const [basketIds, setBasketIds] = useState<number[]>([]);
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [isOverBasket, setIsOverBasket] = useState(false);

  // Feedback & Completion state
  const [feedback, setFeedback] = useState<{ kind: 'correct' | 'gentle'; text: string } | null>(null);
  const [savedRecord, setSavedRecord] = useState<ActivityResultRecord | null>(null);
  const [showJsonPreview, setShowJsonPreview] = useState(false);
  const switchedRef = useRef(false);

  // Evaluate pure adaptive engine decision
  const decision = useMemo(
    () =>
      evaluateAdaptiveTransition({
        currentMode: mode,
        adaptiveEnabled: profile.adaptiveEnabled,
        responsePace: profile.responsePace,
        wrongAttempts,
        hintsUsed,
        elapsedSeconds: elapsedSec,
      }),
    [mode, profile.adaptiveEnabled, profile.responsePace, wrongAttempts, hintsUsed, elapsedSec]
  );

  const performSwitchToDragAndDrop = useCallback(
    (reason: AdaptiveSwitchReason, spokenMessage: string) => {
      if (switchedRef.current) return;
      switchedRef.current = true;
      setMode('drag_and_drop');
      setModesUsed((prev) => (prev.includes('drag_and_drop') ? prev : [...prev, 'drag_and_drop']));
      setSwitchReason(reason);
      setSwitchNotice(spokenMessage);
      setFeedback({ kind: 'gentle', text: spokenMessage });
      playSfx('hint', profile.soundEffects, profile.sensoryFlags.loudSounds);
      speakArabic(spokenMessage, {
        enabled: profile.voiceEnabled,
        rate: profile.speechRate,
        slower: true,
      });
    },
    [profile.soundEffects, profile.sensoryFlags.loudSounds, profile.voiceEnabled, profile.speechRate]
  );

  // Intro audio instruction on fresh question
  useEffect(() => {
    startTimeRef.current = Date.now();
    switchedRef.current = false;
    setMode('visual_counting');
    setModesUsed(['visual_counting']);
    setSwitchReason(null);
    setSwitchNotice(null);
    setElapsedSec(0);
    setWrongAttempts(0);
    setTotalAttempts(0);
    setHintsUsed(0);
    setCountedIndices([]);
    setWrongPickedOptions([]);
    setBasketIds([]);
    setFeedback(null);
    setSavedRecord(null);
    setShowJsonPreview(false);

    speakArabic('عدّ التفاحات الموجودة أمامك، ثم اختر الرقم الصحيح.', {
      enabled: profile.voiceEnabled,
      rate: profile.speechRate,
    });

    return () => stopSpeaking();
  }, [questionIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  // Elapsed response time tracker (stops once completed)
  useEffect(() => {
    if (savedRecord) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [savedRecord, questionIdx]);

  // Automatic transition trigger driven by the pure adaptive engine
  useEffect(() => {
    if (savedRecord) return;
    if (mode === 'visual_counting' && decision.shouldSwitchToDragAndDrop && decision.reason) {
      performSwitchToDragAndDrop(decision.reason, decision.encouragingMessage);
    }
  }, [decision.shouldSwitchToDragAndDrop, decision.reason, decision.encouragingMessage, mode, savedRecord, performSwitchToDragAndDrop]);

  const completeActivity = async (finalAttempts: number, finalWrong: number) => {
    const responseTimeMs = Math.max(500, Date.now() - startTimeRef.current);
    const record: ActivityResultRecord = {
      activity_id: `apple-${Date.now()}`,
      child_id: profile.name || 'child-local',
      world_id: 'numbers',
      skill_key: 'numbers_apple_counting',
      skill_label: 'العد بالتفاحات والتكيّف التلقائي',
      target_number: targetNumber,
      initial_mode: 'visual_counting',
      final_mode: mode,
      display_modes_used: modesUsed,
      switched_automatically: switchReason !== null && switchReason !== 'manual_preview',
      switch_reason: switchReason,
      attempts_count: finalAttempts,
      wrong_attempts: finalWrong,
      correct_count: 1,
      hints_used: hintsUsed,
      response_time_ms: responseTimeMs,
      is_mastered: finalWrong === 0 && hintsUsed <= 1,
      completed_at: new Date().toISOString(),
    };

    await saveActivityResult(record);
    setSavedRecord(record);
    onResultSaved(record);
    playSfx('complete', profile.soundEffects, profile.sensoryFlags.loudSounds);
    speakArabic(
      `أحسنت يا ${profile.name}! الإجابة الصحيحة هي ${numberToArabicWord(targetNumber)}. تم تسجيل نتيجتك بنجاح.`,
      { enabled: profile.voiceEnabled, rate: profile.speechRate }
    );
  };

  // Screen 5: tapping an apple counts it aloud!
  const handleTapCountApple = (index: number) => {
    if (savedRecord) return;
    setCountedIndices((prev) => {
      if (prev.includes(index)) return prev;
      const next = [...prev, index];
      playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
      speakArabic(numberToArabicWord(next.length), {
        enabled: profile.voiceEnabled,
        rate: profile.speechRate,
      });
      return next;
    });
  };

  // Screen 5: choosing a number option
  const handleChooseNumber = (num: number) => {
    if (savedRecord) return;
    const nextTotal = totalAttempts + 1;
    setTotalAttempts(nextTotal);

    if (num === targetNumber) {
      setFeedback({
        kind: 'correct',
        text: `رائع جداً! يوجد ${targetNumber} (${numberToArabicWord(targetNumber)}) تفاحات.`,
      });
      completeActivity(nextTotal, wrongAttempts);
    } else {
      const nextWrong = wrongAttempts + 1;
      setWrongAttempts(nextWrong);
      setWrongPickedOptions((prev) => (prev.includes(num) ? prev : [...prev, num]));
      playSfx('gentleTry', profile.soundEffects, profile.sensoryFlags.loudSounds);

      if (profile.adaptiveEnabled && nextWrong >= 2) {
        // Auto-switch happens smoothly right here via engine logic!
        performSwitchToDragAndDrop(
          'wrong_attempts',
          'لا بأس يا بطل! لنجرّب طريقة أمتع باللمس: اسحب التفاحات داخل السلة معاً.'
        );
      } else {
        const msg = 'محاولة جميلة! المس كل تفاحة لتعدّها بصوت واضح ثم جرّب مجدداً.';
        setFeedback({ kind: 'gentle', text: msg });
        speakArabic(msg, { enabled: profile.voiceEnabled, rate: profile.speechRate, slower: true });
      }
    }
  };

  // Screen 6: move apple into basket (works for drag-and-drop AND tap!)
  const addAppleToBasket = (appleId: number) => {
    if (savedRecord || basketIds.includes(appleId)) return;
    const next = [...basketIds, appleId];
    setBasketIds(next);
    setFeedback(null);
    playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
    speakArabic(numberToArabicWord(next.length), {
      enabled: profile.voiceEnabled,
      rate: profile.speechRate,
    });
  };

  const removeAppleFromBasket = (appleId: number) => {
    if (savedRecord) return;
    setBasketIds((prev) => prev.filter((id) => id !== appleId));
    playSfx('tap', profile.soundEffects, profile.sensoryFlags.loudSounds);
  };

  const verifyBasket = () => {
    if (savedRecord) return;
    const nextTotal = totalAttempts + 1;
    setTotalAttempts(nextTotal);

    if (basketIds.length === targetNumber) {
      setFeedback({
        kind: 'correct',
        text: `عمل رائع! وضعت ${targetNumber} تفاحات بالضبط داخل السلة!`,
      });
      completeActivity(nextTotal, wrongAttempts);
    } else if (basketIds.length < targetNumber) {
      const diff = targetNumber - basketIds.length;
      setWrongAttempts((w) => w + 1);
      playSfx('gentleTry', profile.soundEffects, profile.sensoryFlags.loudSounds);
      const msg = `في السلة ${basketIds.length} فقط. أضف ${diff} تفاحات أخرى لتصل إلى ${targetNumber}!`;
      setFeedback({ kind: 'gentle', text: msg });
      speakArabic(msg, { enabled: profile.voiceEnabled, rate: profile.speechRate, slower: true });
    } else {
      const diff = basketIds.length - targetNumber;
      setWrongAttempts((w) => w + 1);
      playSfx('gentleTry', profile.soundEffects, profile.sensoryFlags.loudSounds);
      const msg = `رائع! لكن زادت ${diff} تفاحات عن المطلوب. المس تفاحة من السلة لإرجاعها.`;
      setFeedback({ kind: 'gentle', text: msg });
      speakArabic(msg, { enabled: profile.voiceEnabled, rate: profile.speechRate, slower: true });
    }
  };

  const handleRequestHelp = () => {
    const nextHints = hintsUsed + 1;
    setHintsUsed(nextHints);
    playSfx('hint', profile.soundEffects, profile.sensoryFlags.loudSounds);

    if (mode === 'visual_counting' && profile.adaptiveEnabled && nextHints >= 2) {
      performSwitchToDragAndDrop(
        'help_requested',
        'بكل سرور! دعنا نحلّها بيدينا عبر سحب التفاحات إلى السلة.'
      );
      return;
    }

    const helpText =
      mode === 'visual_counting'
        ? 'المس كل تفاحة لتظهر فوقها أرقام العد من 1 حتى الآخر، ثم اختر الرقم نفسه.'
        : `نريد ${numberToArabicWord(targetNumber)} تفاحات في السلة. لديك الآن ${numberToArabicWord(basketIds.length)}.`;
    setFeedback({ kind: 'gentle', text: helpText });
    speakArabic(helpText, { enabled: profile.voiceEnabled, rate: profile.speechRate, slower: true });
  };

  const delayLimit = RESPONSE_DELAY_THRESHOLDS_SEC[profile.responsePace] ?? 14;
  const mood: MascotMood = savedRecord
    ? 'celebrating'
    : mode === 'drag_and_drop'
      ? 'encouraging'
      : feedback?.kind === 'gentle'
        ? 'thinking'
        : 'happy';

  // Completion Screen showing real saved ActivityResultRecord for Programmer 3!
  if (savedRecord) {
    return (
      <div className="max-w-2xl mx-auto py-4 pb-12 space-y-6 animate-soft-pop">
        <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-6 sm:p-7 text-center space-y-5">
          <div className="w-20 h-20 rounded-full bg-[#EEF4EF] border-4 border-[#95B89E] flex items-center justify-center mx-auto">
            <Check size={40} className="text-[#4F7E5B]" strokeWidth={3} />
          </div>
          <Mascot id={profile.mascot} mood="celebrating" size={84} />
          <div className="space-y-1">
            <h1 className="font-display text-3xl font-extrabold text-[var(--mdk-ink)]">
              أحسنت يا {profile.name}!
            </h1>
            <p className="text-sm text-[var(--mdk-ink-muted)]">
              تم تسجيل نتيجة النشاط وتفاصيل التكيّف لتظهر في تقرير ولي الأمر والمعلم.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-2xl bg-[#EEF4EF] p-3.5 space-y-1">
              <div className="text-[11px] text-[var(--mdk-ink-muted)]">طريقة النهاية</div>
              <div className="font-display text-sm font-bold text-[var(--mdk-ink)]">
                {savedRecord.final_mode === 'drag_and_drop' ? 'سحب وإفلات (6)' : 'عد بصري (5)'}
              </div>
            </div>
            <div className="rounded-2xl bg-[#FBF6E6] p-3.5 space-y-1">
              <div className="text-[11px] text-[var(--mdk-ink-muted)]">المحاولات</div>
              <div className="font-display text-xl font-extrabold text-[var(--mdk-ink)] tabular-nums">
                {savedRecord.attempts_count}
              </div>
            </div>
            <div className="rounded-2xl bg-[#EDF4F8] p-3.5 space-y-1">
              <div className="text-[11px] text-[var(--mdk-ink-muted)]">وقت الاستجابة</div>
              <div className="font-display text-xl font-extrabold text-[var(--mdk-ink)] tabular-nums">
                {Math.round(savedRecord.response_time_ms / 1000)} ث
              </div>
            </div>
            <div className="rounded-2xl bg-[#FDF2EB] p-3.5 space-y-1">
              <div className="text-[11px] text-[var(--mdk-ink-muted)]">النجوم</div>
              <div className="font-display text-xl font-extrabold text-[#C9962B] inline-flex items-center gap-1 tabular-nums">
                <Star size={16} className="fill-[#D9A036] text-[#D9A036]" /> +3
              </div>
            </div>
          </div>

          <div className="text-xs text-[var(--mdk-ink-muted)]">
            سبب التحويل: <strong className="text-[var(--mdk-ink)]">{formatSwitchReasonArabic(savedRecord.switch_reason)}</strong>
            {' · '}المساعدات المستخدمة: <strong className="tabular-nums">{savedRecord.hints_used}</strong>
          </div>

          {/* Toggleable handoff payload preview for Programmer 3 / Supabase integration */}
          <div className="text-right">
            <button
              type="button"
              onClick={() => setShowJsonPreview((v) => !v)}
              className="text-xs font-bold text-[var(--mdk-accent)] hover:underline cursor-pointer"
            >
              {showJsonPreview
                ? 'إخفاء سجل البيانات المرسل للمبرمجة الثالثة'
                : 'عرض سجل البيانات المحفوظ (ActivityResult JSON)'}
            </button>
            {showJsonPreview && (
              <pre
                dir="ltr"
                className="mt-2 p-4 rounded-2xl bg-[#1D3557] text-[#EEF4EF] text-[11px] overflow-x-auto leading-relaxed"
              >
                {JSON.stringify(savedRecord, null, 2)}
              </pre>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setQuestionIdx((i) => i + 1)}
              className="min-h-[50px] px-7 rounded-2xl bg-[var(--mdk-accent)] hover:bg-[var(--mdk-accent-hover)] text-white font-bold text-sm cursor-pointer"
            >
              سؤال تفاحات جديد
            </button>
            <button
              type="button"
              onClick={onExit}
              className="min-h-[50px] px-7 rounded-2xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] text-[var(--mdk-ink)] font-bold text-sm cursor-pointer"
            >
              العودة للرئيسية
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-12">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[44px] px-4 rounded-xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] text-sm font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowRight size={17} />
          <span>خروج</span>
        </button>

        <div className="text-center">
          <div className="text-xs font-bold text-[var(--mdk-accent)]">
            {mode === 'visual_counting'
              ? 'الشاشة 5 · العد البصري بالتفاحات'
              : 'الشاشة 6 · السحب والإفلات إلى السلة'}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenBreak}
          className="min-h-[44px] px-3 rounded-xl bg-[var(--mdk-surface-soft)] text-[var(--mdk-ink)] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Leaf size={15} className="text-[var(--mdk-accent)]" />
          <span>استراحة</span>
        </button>
      </div>

      {/* Main Activity Card */}
      <div className="rounded-3xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] p-5 sm:p-7 space-y-6">
        {/* Companion Guide + Audio + Help */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--mdk-border)]">
          <div className="flex items-center gap-3">
            <Mascot id={profile.mascot} mood={mood} size={56} />
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-[var(--mdk-ink)]">
                {mode === 'visual_counting'
                  ? 'كم تفاحة ترى على الشاشة؟'
                  : `اسحب ${targetNumber} (${numberToArabicWord(targetNumber)}) تفاحات داخل السلة`}
              </div>
              <div className="text-xs text-[var(--mdk-ink-muted)] tabular-nums">
                الوقت: {elapsedSec} ث · المحاولات: {totalAttempts} · التكيّف:{' '}
                {profile.adaptiveEnabled ? 'مفعّل' : 'متوقف'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                speakArabic(
                  mode === 'visual_counting'
                    ? 'عدّ التفاحات الموجودة أمامك، ثم اختر الرقم الصحيح.'
                    : `اسحب ${numberToArabicWord(targetNumber)} تفاحات إلى داخل السلة.`,
                  {
                    enabled: true,
                    rate: profile.speechRate,
                    slower: decision.shouldSlowDownVoice,
                  }
                )
              }
              className="min-h-[42px] px-3.5 rounded-xl bg-[var(--mdk-sky-soft)] border border-[var(--mdk-sky-border)] text-xs font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 size={15} />
              <span>{decision.shouldSlowDownVoice ? 'استمع ببطء' : 'تعليمات صوتية'}</span>
            </button>

            <button
              type="button"
              onClick={handleRequestHelp}
              className="min-h-[42px] px-3.5 rounded-xl bg-[#FBF6E6] border border-[#E8D8A9] text-xs font-bold text-[var(--mdk-ink)] flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle size={15} className="text-[#C9962B]" />
              <span>مساعدة</span>
            </button>
          </div>
        </div>

        {/* Auto-switch notice banner */}
        {switchNotice && mode === 'drag_and_drop' && (
          <div className="rounded-2xl bg-[#EEF4EF] border border-[#95B89E] px-4 py-3 text-sm font-bold text-[#2F583B] text-center animate-soft-pop">
            {switchNotice}
          </div>
        )}

        {/* SCREEN 5: VISUAL APPLE COUNTING */}
        {mode === 'visual_counting' && (
          <div className="space-y-6">
            <div className="rounded-3xl bg-[#FDF2EB] border border-[#ECD7C6] p-6 space-y-4">
              <p className="text-xs font-medium text-[var(--mdk-ink-muted)] text-center">
                اضغط على كل تفاحة لتعدّها بصوت واضح
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 py-2">
                {Array.from({ length: targetNumber }).map((_, idx) => {
                  const orderIdx = countedIndices.indexOf(idx);
                  const isCounted = orderIdx >= 0;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleTapCountApple(idx)}
                      className={`p-3 rounded-2xl border-2 transition cursor-pointer active:scale-95 ${
                        isCounted
                          ? 'bg-white border-[var(--mdk-accent)] scale-[1.04]'
                          : 'bg-white/60 border-transparent hover:bg-white'
                      }`}
                      aria-label={`تفاحة رقم ${idx + 1}`}
                    >
                      <AppleSvg size={64} countedNumber={isCounted ? orderIdx + 1 : undefined} />
                    </button>
                  );
                })}
              </div>
              {countedIndices.length > 0 && (
                <div className="text-center text-sm font-bold text-[var(--mdk-accent)] tabular-nums">
                  عدد التفاحات التي لمستها: {countedIndices.length}
                </div>
              )}
            </div>

            {/* Number choices */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {options.map((num) => {
                const isWrong = wrongPickedOptions.includes(num);
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleChooseNumber(num)}
                    className={`min-h-[82px] rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition cursor-pointer active:scale-[0.98] ${
                      isWrong
                        ? 'bg-[#FBF0F0] border-[#E0B6B6] opacity-65 text-[var(--mdk-ink-muted)]'
                        : 'bg-[var(--mdk-surface)] border-[var(--mdk-border)] hover:border-[var(--mdk-accent)] hover:bg-[var(--mdk-accent-soft)] text-[var(--mdk-ink)]'
                    }`}
                  >
                    <span className="font-display text-4xl font-extrabold tabular-nums">
                      {num}
                    </span>
                    <span className="text-xs text-[var(--mdk-ink-muted)]">
                      {numberToArabicWord(num)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SCREEN 6: DRAG & DROP APPLES INTO BASKET */}
        {mode === 'drag_and_drop' && (
          <div className="space-y-5 animate-soft-pop">
            {/* Target number header */}
            <div className="rounded-2xl bg-[#FBF6E6] border border-[#E8D8A9] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-14 h-14 rounded-2xl bg-white border-2 border-[#D9A036] flex items-center justify-center font-display text-3xl font-extrabold text-[var(--mdk-ink)] tabular-nums">
                  {targetNumber}
                </span>
                <div>
                  <div className="font-display text-lg font-bold text-[var(--mdk-ink)]">
                    ضع {numberToArabicWord(targetNumber)} تفاحات في السلة
                  </div>
                  <div className="text-xs text-[var(--mdk-ink-muted)]">
                    اسحب التفاحة وأفلتها في السلة، أو المسها لإضافتها مباشرةً.
                  </div>
                </div>
              </div>
              <span className="font-display text-xl font-extrabold text-[var(--mdk-accent)] tabular-nums">
                {basketIds.length} / {targetNumber}
              </span>
            </div>

            {/* Available apples tray */}
            <div className="rounded-2xl bg-[#FAF7F2] border border-[var(--mdk-border)] p-4">
              <div className="text-xs font-bold text-[var(--mdk-ink-muted)] mb-3 text-center">
                التفاحات المتاحة ({poolCount - basketIds.length})
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 min-h-[82px]">
                {Array.from({ length: poolCount }).map((_, id) => {
                  const inBasket = basketIds.includes(id);
                  if (inBasket) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      draggable
                      onDragStart={() => setDraggingId(id)}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setIsOverBasket(false);
                      }}
                      onClick={() => addAppleToBasket(id)}
                      className="p-2.5 rounded-2xl bg-white border-2 border-[var(--mdk-border)] hover:border-[var(--mdk-accent)] active:scale-95 transition cursor-grab active:cursor-grabbing"
                      aria-label={`اسحب التفاحة ${id + 1}`}
                    >
                      <AppleSvg size={54} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Drop Zone: The Woven Basket */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsOverBasket(true);
              }}
              onDragLeave={() => setIsOverBasket(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsOverBasket(false);
                if (draggingId !== null) {
                  addAppleToBasket(draggingId);
                  setDraggingId(null);
                }
              }}
              className={`rounded-3xl border-3 border-dashed p-5 min-h-[150px] flex flex-col items-center justify-center gap-3 transition ${
                isOverBasket
                  ? 'bg-[#EEF4EF] border-[var(--mdk-accent)] scale-[1.01]'
                  : 'bg-[#F5EBDC] border-[#C9A378]'
              }`}
            >
              <div className="text-sm font-bold text-[#7A5633]">
                🧺 السلة — {basketIds.length === 0 ? 'أسقط التفاحات هنا' : 'المس تفاحة لإخراجها'}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {basketIds.map((id, orderIdx) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => removeAppleFromBasket(id)}
                    className="p-1.5 rounded-xl bg-white/85 border border-[#C9A378] cursor-pointer hover:opacity-80"
                    aria-label="إخراج تفاحة من السلة"
                  >
                    <AppleSvg size={46} countedNumber={orderIdx + 1} />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={verifyBasket}
                className="min-h-[52px] px-8 rounded-2xl bg-[var(--mdk-accent)] hover:bg-[var(--mdk-accent-hover)] text-white font-bold text-base cursor-pointer"
              >
                تحقق من إجابتي
              </button>
              <button
                type="button"
                onClick={() => setBasketIds([])}
                className="min-h-[52px] px-5 rounded-2xl bg-[var(--mdk-surface)] border border-[var(--mdk-border)] text-[var(--mdk-ink-muted)] font-bold text-sm flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={16} />
                <span>إفراغ السلة</span>
              </button>
            </div>
          </div>
        )}

        {/* Encouraging Feedback */}
        {feedback && (
          <div
            className={`rounded-2xl p-4 text-center text-sm font-bold animate-soft-pop ${
              feedback.kind === 'correct'
                ? 'bg-[#EEF4EF] border border-[#C7D9CD] text-[#2F583B]'
                : 'bg-[#FDF2EB] border border-[#ECD7C6] text-[#8C522E]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Quiet adaptive status strip + presenter test switch button */}
        <div className="pt-3 border-t border-[var(--mdk-border)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--mdk-ink-muted)]">
          <div className="flex items-center gap-2 tabular-nums">
            <Clock size={14} />
            <span>
              {mode === 'visual_counting' && profile.adaptiveEnabled
                ? `التحويل التلقائي عند محاولتين أو بعد ${delayLimit} ث`
                : 'وضع التفاعل باللمس مفعّل'}
            </span>
          </div>

          {mode === 'visual_counting' && (
            <button
              type="button"
              onClick={() =>
                performSwitchToDragAndDrop(
                  'manual_preview',
                  'تم التحويل إلى الشاشة 6 (السحب والإفلات) للتجربة المباشرة.'
                )
              }
              className="min-h-[38px] px-3 rounded-xl bg-[var(--mdk-surface-soft)] hover:bg-[var(--mdk-accent-soft)] text-[var(--mdk-ink)] font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeftRight size={14} />
              <span>تجربة الشاشة 6 (السحب والإفلات)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
