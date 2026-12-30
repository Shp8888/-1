import assert from 'node:assert/strict';
import { buildActivitySession, summarizeSession, calculateAccuracy, TARGET_SEQUENCE } from '../src/engine/sessionSummary.ts';
import { CHILD_ID, mapLearnerProfile } from '../src/services/learnerProfile.ts';

const records = TARGET_SEQUENCE.map((target, i) => {
  const wrong = i === 1 ? 2 : i === 3 ? 1 : 0;
  return {
    activity_id: `activity-${i}`,
    child_id: CHILD_ID,
    world_id: 'numbers',
    skill_key: 'numbers_apple_counting',
    skill_label: 'العد بالتفاحات',
    target_number: target,
    initial_mode: 'visual_counting',
    final_mode: i === 1 ? 'drag_and_drop' : 'visual_counting',
    display_modes_used: i === 1 ? ['visual_counting', 'drag_and_drop'] : ['visual_counting'],
    switched_automatically: i === 1,
    switch_reason: i === 1 ? 'wrong_attempts' : null,
    attempts_count: wrong + 1,
    wrong_attempts: wrong,
    correct_count: 1,
    hints_used: i === 1 ? 2 : 0,
    response_time_ms: 5000 + i * 1000,
    is_mastered: wrong === 0,
    completed_at: '2026-12-30T12:00:00.000Z',
  };
});
const summary = summarizeSession(records);
assert.deepEqual(summary, { correctAnswers: 5, wrongAnswers: 3, completedActivities: 5, totalActivities: 5, duration: 35 });
assert.equal(calculateAccuracy(summary), 63);
const payload = buildActivitySession(records, CHILD_ID);
assert.equal(payload.accuracy, 63);
assert.equal(payload.autoSwitchCount, 1);
assert.equal(payload.hintsUsed, 2);
assert.equal(payload.activityResults.length, 5);
assert.throws(() => buildActivitySession(records.slice(0, 4), CHILD_ID));
assert.throws(() => buildActivitySession([records[0], ...records.slice(0, 4)], CHILD_ID));
assert.throws(() => buildActivitySession(records.map((r, i) => i === 0 ? { ...r, child_id: 'other' } : r), CHILD_ID));
assert.throws(() => buildActivitySession(records.map((r, i) => i === 0 ? { ...r, wrong_attempts: 99 } : r), CHILD_ID));
assert.equal(calculateAccuracy({ ...summary, correctAnswers: 0, wrongAnswers: 0 }), 0);

const p = mapLearnerProfile({
  name: 'اختبار', age: 8, stage: 'ابتدائي',
  learningMethods: ['images'], preferences: ['visual', 'touch'],
  responseSpeed: 'slow', learningPace: 'gradual', displayMode: 'contrast',
  sensitivities: ['sounds', 'effects'], adaptiveLearning: false, selectedSubjects: ['math', 'life', 'arabic'],
});
assert.equal(p.name, 'اختبار');
assert.equal(p.age, 8);
assert.equal(p.stage, 'primary');
assert.equal(p.voiceEnabled, false);
assert.equal(p.soundEffects, false);
assert.equal(p.adaptiveEnabled, false);
assert.equal(p.responsePace, 'calm');
assert.equal(p.speechRate, 0.65);
assert.equal(p.displayTheme, 'highContrast');
assert.equal(p.sensoryFlags.loudSounds, true);
assert.equal(p.reduceMotion, true);
assert.deepEqual(p.focusWorlds, ['numbers', 'letters']);
assert.equal(mapLearnerProfile({ learningMethods: ['audio'], preferences: ['audio'], responseSpeed: 'fast' }).voiceEnabled, true);
assert.equal(mapLearnerProfile({ responseSpeed: 'fast' }).responsePace, 'fast');
console.log('Session aggregation, validation and profile mapping assertions passed.');
