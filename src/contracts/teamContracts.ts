/**
 * عقود البيانات المشتركة بين فريق المبرمجات الثلاث في تطبيق «مدارك»
 * - المبرمجة الأولى (الشاشات 1–4): الحسابات، ملف الطفل، تفعيل التكيّف، اختيار المواد.
 * - المبرمجة الثانية (الشاشتين 5–6): الأنشطة التفاعلية (العد بالتفاحات + السحب والإفلات) ومحرك التكيّف.
 * - المبرمجة الثالثة (الشاشتين 7–8 + Supabase): حفظ النتائج، الاستراحة، وتقارير الأهل والمعلم.
 *
 * هذا الملف مكتوب بـ TypeScript نقي بدون اعتماد على الويب حتى يمكن نقله مباشرة إلى React Native + Expo.
 */

import type { LearningWorldId, ResponsePace } from '../types/madarek';

export type ActivityPresentationMode = 'visual_counting' | 'drag_and_drop';

export type AdaptiveSwitchReason =
  | 'wrong_attempts'
  | 'response_delay'
  | 'help_requested'
  | 'manual_preview'
  | null;

/** ما تستلمه المبرمجة الثانية من المبرمجة الأولى (الشاشات 1–4) */
export interface LearnerSessionInput {
  child_id: string;
  child_name: string;
  age: number;
  adaptive_enabled: boolean;
  response_pace: ResponsePace;
  voice_enabled: boolean;
  speech_rate: number;
  sound_effects: boolean;
  soften_sounds: boolean;
  selected_world: LearningWorldId;
}

/** ما تُرسله المبرمجة الثانية إلى المبرمجة الثالثة (Supabase table: activity_results) */
export interface ActivityResultRecord {
  activity_id: string;
  child_id: string;
  world_id: LearningWorldId;
  skill_key: string;
  skill_label: string;
  target_number: number;
  initial_mode: ActivityPresentationMode;
  final_mode: ActivityPresentationMode;
  display_modes_used: ActivityPresentationMode[];
  switched_automatically: boolean;
  switch_reason: AdaptiveSwitchReason;
  attempts_count: number;
  wrong_attempts: number;
  correct_count: number;
  hints_used: number;
  response_time_ms: number;
  is_mastered: boolean;
  completed_at: string;
}

/** حالة مراقبة السؤال الحالية داخل محرك التكيّف */
export interface AdaptiveMetricsSnapshot {
  currentMode: ActivityPresentationMode;
  adaptiveEnabled: boolean;
  responsePace: ResponsePace;
  wrongAttempts: number;
  hintsUsed: number;
  elapsedSeconds: number;
}

/** قرار محرك التكيّف */
export interface AdaptiveTransitionDecision {
  shouldSwitchToDragAndDrop: boolean;
  shouldShowHint: boolean;
  shouldSlowDownVoice: boolean;
  reason: AdaptiveSwitchReason;
  encouragingMessage: string;
  hintStage: 1 | 2 | 3 | 4 | 5;
}
