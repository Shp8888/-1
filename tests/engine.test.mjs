import assert from 'node:assert/strict';
import { evaluateAdaptiveTransition } from '../src/engine/adaptiveActivityEngine.ts';
const base = { currentMode: 'visual_counting', adaptiveEnabled: true, responsePace: 'calm', wrongAttempts: 0, hintsUsed: 0, elapsedSeconds: 0 };
assert.equal(evaluateAdaptiveTransition(base).shouldSwitchToDragAndDrop, false);
assert.equal(evaluateAdaptiveTransition({ ...base, wrongAttempts: 1 }).shouldShowHint, true);
assert.equal(evaluateAdaptiveTransition({ ...base, wrongAttempts: 2 }).reason, 'wrong_attempts');
assert.equal(evaluateAdaptiveTransition({ ...base, hintsUsed: 2 }).reason, 'help_requested');
for (const [pace, threshold] of [['calm',20], ['medium',14], ['fast',10]]) {
  assert.equal(evaluateAdaptiveTransition({ ...base, responsePace: pace, elapsedSeconds: threshold-1 }).shouldSwitchToDragAndDrop, false);
  assert.equal(evaluateAdaptiveTransition({ ...base, responsePace: pace, elapsedSeconds: threshold }).reason, 'response_delay');
}
assert.equal(evaluateAdaptiveTransition({ ...base, adaptiveEnabled: false, wrongAttempts: 9, hintsUsed: 9, elapsedSeconds: 99 }).shouldSwitchToDragAndDrop, false);
assert.equal(evaluateAdaptiveTransition({ ...base, currentMode: 'drag_and_drop', wrongAttempts: 9, elapsedSeconds: 99 }).shouldSwitchToDragAndDrop, false);
console.log('12 adaptive-engine assertions passed.');
