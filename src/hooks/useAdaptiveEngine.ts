import { useCallback, useEffect, useRef, useState } from 'react';
import type { ResponsePace } from '../types/madarek';

export type HintStage = 1 | 2 | 3 | 4 | 5;

export interface AdaptiveStageInfo {
  stage: HintStage;
  title: string;
  description: string;
}

export const HINT_STAGE_META: Record<HintStage, AdaptiveStageInfo> = {
  1: { stage: 1, title: 'اقرأ واستمع', description: 'عرض واضح للسؤال مع تعليمات صوتية هادئة' },
  2: { stage: 2, title: 'شرح أبسط وأبطأ', description: 'إعادة طرح السؤال بصياغة أسهل وبصوت أبطأ' },
  3: { stage: 3, title: 'تلميح مساعد', description: 'إشارة بصرية أو صوتية تقربك من الفكرة' },
  4: { stage: 4, title: 'تقليل الاختيارات', description: 'حذف خيارات مشتتة لتسهيل التركيز' },
  5: { stage: 5, title: 'مثال محلول', description: 'شرح لطيف للحل ثم محاولة جديدة مريحة' },
};

const PACE_WAIT_SECONDS: Record<ResponsePace, number> = {
  calm: 18,
  medium: 13,
  fast: 9,
};

interface UseAdaptiveEngineOptions {
  enabled: boolean;
  responsePace: ResponsePace;
  questionKey: string;
  isPaused: boolean;
  isAnswered: boolean;
  onAutoAdvanceStage?: (newStage: HintStage) => void;
}

/**
 * Core Adaptive 5-Stage Hint Engine for Madarek.
 * Never punishes or judges a child by speed alone; gently adapts how the question
 * is presented if the child pauses or needs extra support.
 */
export function useAdaptiveEngine({
  enabled,
  responsePace,
  questionKey,
  isPaused,
  isAnswered,
  onAutoAdvanceStage,
}: UseAdaptiveEngineOptions) {
  const [stage, setStage] = useState<HintStage>(1);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [hintsRequested, setHintsRequested] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const stageRef = useRef<HintStage>(1);
  const pausedCallbackRef = useRef(onAutoAdvanceStage);
  pausedCallbackRef.current = onAutoAdvanceStage;

  useEffect(() => {
    setStage(1);
    stageRef.current = 1;
    setElapsedSec(0);
    setWrongAttempts(0);
  }, [questionKey]);

  // Gentle idle timer that steps up presentation support instead of skipping the question
  useEffect(() => {
    if (!enabled || isPaused || isAnswered) return;
    const waitThreshold = PACE_WAIT_SECONDS[responsePace] ?? 13;

    const interval = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        // Never rush past stage 4 automatically without user choice — let stage 5 come on explicit help or extra delay
        if (next > 0 && next % waitThreshold === 0 && stageRef.current < 4) {
          const nextStage = (stageRef.current + 1) as HintStage;
          stageRef.current = nextStage;
          setStage(nextStage);
          pausedCallbackRef.current?.(nextStage);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [enabled, isPaused, isAnswered, responsePace, questionKey]);

  const requestNextHint = useCallback(() => {
    setHintsRequested((h) => h + 1);
    setStage((prev) => {
      const next = Math.min(5, prev + 1) as HintStage;
      stageRef.current = next;
      return next;
    });
  }, []);

  const recordWrongAttempt = useCallback(() => {
    setWrongAttempts((w) => w + 1);
    setStage((prev) => {
      const next = Math.min(5, prev + 1) as HintStage;
      stageRef.current = next;
      return next;
    });
  }, []);

  const resetQuestionAdaptive = useCallback(() => {
    setStage(1);
    stageRef.current = 1;
    setElapsedSec(0);
    setWrongAttempts(0);
  }, []);

  return {
    stage,
    stageMeta: HINT_STAGE_META[stage],
    elapsedSec,
    hintsRequested,
    wrongAttempts,
    requestNextHint,
    recordWrongAttempt,
    resetQuestionAdaptive,
  };
}
