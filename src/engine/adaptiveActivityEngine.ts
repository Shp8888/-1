/**
 * محرك التكيّف التلقائي — المبرمجة الثانية (الشاشتين 5 و6)
 * منطق JavaScript/TypeScript نقي قابل للنسخ مباشرة إلى مشروع React Native + Expo.
 *
 * يراقب:
 * 1) عدد المحاولات الخاطئة (wrongAttempts)
 * 2) وقت الاستجابة مقارنةً بوتيرة الطفل (responsePace)
 * 3) عدد مرات طلب المساعدة (hintsUsed)
 *
 * ويحوّل طريقة عرض السؤال تلقائياً من:
 *   «الشاشة 5: العد البصري بالتفاحات» ← إلى → «الشاشة 6: السحب والإفلات إلى السلة»
 * دون عقاب للطفل، ودون الاعتماد على سرعة الإجابة وحدها للحكم على مستواه.
 */

import type {
  AdaptiveMetricsSnapshot,
  AdaptiveTransitionDecision,
} from '../contracts/teamContracts';
import type { ResponsePace } from '../types/madarek';

export const RESPONSE_DELAY_THRESHOLDS_SEC: Record<ResponsePace, number> = {
  calm: 20,
  medium: 14,
  fast: 10,
};

export const WRONG_ATTEMPTS_BEFORE_SWITCH = 2;

export function evaluateAdaptiveTransition(
  snapshot: AdaptiveMetricsSnapshot
): AdaptiveTransitionDecision {
  const delayLimit = RESPONSE_DELAY_THRESHOLDS_SEC[snapshot.responsePace] ?? 14;
  const hasDelay = snapshot.elapsedSeconds >= delayLimit;
  const hasHalfDelay = snapshot.elapsedSeconds >= Math.round(delayLimit * 0.55);

  // If already in drag-and-drop mode (Screen 6), provide supportive hints rather than switching back
  if (snapshot.currentMode === 'drag_and_drop') {
    const stage: 1 | 2 | 3 | 4 | 5 =
      snapshot.wrongAttempts >= 2 || snapshot.hintsUsed >= 2
        ? 5
        : snapshot.wrongAttempts === 1 || snapshot.hintsUsed >= 1
          ? 3
          : hasHalfDelay
            ? 2
            : 1;

    return {
      shouldSwitchToDragAndDrop: false,
      shouldShowHint: stage >= 2,
      shouldSlowDownVoice: stage >= 2,
      reason: null,
      hintStage: stage,
      encouragingMessage:
        stage >= 3
          ? 'اسحب كل تفاحة إلى السلة بهدوء، وانظر إلى العداد يتغير أمامك!'
          : 'ممتاز! اسحب التفاحات واحدة تلو الأخرى داخل السلة.',
    };
  }

  // Adaptive disabled by Programmer 1 settings: stay in visual mode with optional gentle hint
  if (!snapshot.adaptiveEnabled) {
    const showHint = snapshot.hintsUsed >= 1 || snapshot.wrongAttempts >= 1;
    return {
      shouldSwitchToDragAndDrop: false,
      shouldShowHint: showHint,
      shouldSlowDownVoice: snapshot.hintsUsed >= 1,
      reason: null,
      hintStage: showHint ? 2 : 1,
      encouragingMessage: showHint
        ? 'المس كل تفاحة لتعدّها معاً بصوت واضح.'
        : 'عدّ التفاحات بهدوء ثم اختر الرقم الصحيح.',
    };
  }

  // Trigger 1: Repeated wrong attempts -> switch automatically to Screen 6 (Drag & Drop)
  if (snapshot.wrongAttempts >= WRONG_ATTEMPTS_BEFORE_SWITCH) {
    return {
      shouldSwitchToDragAndDrop: true,
      shouldShowHint: true,
      shouldSlowDownVoice: true,
      reason: 'wrong_attempts',
      hintStage: 4,
      encouragingMessage:
        'لا بأس يا بطل! لنجرّب طريقة أمتع باللمس: اسحب التفاحات داخل السلة معاً.',
    };
  }

  // Trigger 2: Noticeable pause/response delay -> switch automatically to tactile Drag & Drop
  if (hasDelay) {
    return {
      shouldSwitchToDragAndDrop: true,
      shouldShowHint: true,
      shouldSlowDownVoice: true,
      reason: 'response_delay',
      hintStage: 4,
      encouragingMessage:
        'خذ وقتك تماماً! غيّرنا الطريقة إلى لعبة السحب والإفلات لتصبح أسهل وأمتع.',
    };
  }

  // Trigger 3: Child explicitly asked for help twice -> switch to Drag & Drop
  if (snapshot.hintsUsed >= 2) {
    return {
      shouldSwitchToDragAndDrop: true,
      shouldShowHint: true,
      shouldSlowDownVoice: true,
      reason: 'help_requested',
      hintStage: 4,
      encouragingMessage:
        'بكل سرور! دعنا نحلّها بيدينا عبر سحب التفاحات إلى السلة.',
    };
  }

  // Intermediate support inside Screen 5 (Visual Counting) before switching
  if (snapshot.wrongAttempts === 1) {
    return {
      shouldSwitchToDragAndDrop: false,
      shouldShowHint: true,
      shouldSlowDownVoice: true,
      reason: null,
      hintStage: 3,
      encouragingMessage:
        'محاولة رائعة! المس كل تفاحة لتسمع العدد، ثم اختر الرقم المطابق.',
    };
  }

  if (snapshot.hintsUsed === 1 || hasHalfDelay) {
    return {
      shouldSwitchToDragAndDrop: false,
      shouldShowHint: true,
      shouldSlowDownVoice: true,
      reason: null,
      hintStage: 2,
      encouragingMessage:
        'دعنا نعدّ التفاحات ببطء معاً: المس التفاحة الأولى ثم التالية.',
    };
  }

  return {
    shouldSwitchToDragAndDrop: false,
    shouldShowHint: false,
    shouldSlowDownVoice: false,
    reason: null,
    hintStage: 1,
    encouragingMessage: 'كم تفاحة ترى على الشاشة؟ يمكنك لمس كل تفاحة لتعدّها.',
  };
}

/** صياغة سبب التحويل باللغة العربية لعرضه في تقرير المبرمجة الثالثة */
export function formatSwitchReasonArabic(
  reason: AdaptiveTransitionDecision['reason']
): string {
  switch (reason) {
    case 'wrong_attempts':
      return 'محاولتان تحتاجان دعماً';
    case 'response_delay':
      return 'وقت إضافي للاستجابة';
    case 'help_requested':
      return 'طلب المساعدة';
    case 'manual_preview':
      return 'انتقال يدوي للتجربة';
    default:
      return 'لم يحتج تحويلاً';
  }
}
