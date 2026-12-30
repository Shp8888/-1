import { router } from 'expo-router';
import { saveSession } from './getResults';
import { buildActivitySession, calculateAccuracy, type SessionSummary } from './engine/sessionSummary';
import { CHILD_ID } from './services/learnerProfile';
import type { ActivityResultRecord } from './contracts/teamContracts';

export type CompletedActivitySession = {
  sessionId: string;
  expectedUid: string;
  records: ActivityResultRecord[];
};

export async function finishSession(data: SessionSummary, activity?: CompletedActivitySession, shouldNavigate = () => true) {
  // For the integrated game, derive every displayed number from actual activity records.
  const payload = activity ? buildActivitySession(activity.records, CHILD_ID) : {
    ...data,
    accuracy: calculateAccuracy(data),
  };
  await saveSession(payload, activity);
  if (shouldNavigate()) router.replace('/progress');
}
