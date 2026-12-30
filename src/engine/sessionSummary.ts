import type { ActivityResultRecord } from '../contracts/teamContracts';

export const TARGET_SEQUENCE = [4, 3, 5, 6, 4];

export interface SessionSummary {
  correctAnswers: number;
  wrongAnswers: number;
  completedActivities: number;
  totalActivities: number;
  duration: number; // seconds
}

export function summarizeSession(records: ActivityResultRecord[]): SessionSummary {
  return {
    correctAnswers: records.reduce((sum, record) => sum + record.correct_count, 0),
    wrongAnswers: records.reduce((sum, record) => sum + record.wrong_attempts, 0),
    completedActivities: records.length,
    totalActivities: TARGET_SEQUENCE.length,
    duration: Math.round(records.reduce((sum, record) => sum + record.response_time_ms, 0) / 1000),
  };
}

export function calculateAccuracy(summary: SessionSummary): number {
  const total = summary.correctAnswers + summary.wrongAnswers;
  return total > 0 ? Math.round(summary.correctAnswers / total * 100) : 0;
}

export function buildActivitySession(records: ActivityResultRecord[], childId: string) {
  if (records.length !== TARGET_SEQUENCE.length ||
      new Set(records.map(record => record.activity_id)).size !== records.length ||
      records.some((record, index) => record.child_id !== childId ||
        record.world_id !== 'numbers' || record.target_number !== TARGET_SEQUENCE[index] ||
        record.correct_count !== 1 || !Number.isInteger(record.wrong_attempts) ||
        record.wrong_attempts < 0 || record.attempts_count !== record.wrong_attempts + 1 ||
        !Number.isInteger(record.hints_used) || record.hints_used < 0 ||
        !Number.isFinite(record.response_time_ms) || record.response_time_ms < 0)) {
    throw new Error('بيانات الجلسة غير مكتملة أو غير صحيحة');
  }
  const summary = summarizeSession(records);
  return {
    ...summary,
    accuracy: calculateAccuracy(summary),
    activityType: 'apple-counting' as const,
    activityResults: records,
    autoSwitchCount: records.filter(record => record.switched_automatically).length,
    hintsUsed: records.reduce((sum, record) => sum + record.hints_used, 0),
  };
}
