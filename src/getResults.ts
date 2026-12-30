import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { CHILD_ID } from './services/learnerProfile';
import type { ActivityResultRecord } from './contracts/teamContracts';
import type { SessionSummary } from './engine/sessionSummary';

export type Results = SessionSummary & { accuracy: number };

type SessionPayload = Results & {
  activityType?: 'apple-counting';
  activityResults?: ActivityResultRecord[];
  autoSwitchCount?: number;
  hintsUsed?: number;
};

async function getSessionsRef(expectedUid?: string) {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user || user.isAnonymous || (expectedUid && user.uid !== expectedUid)) {
    throw new Error('يرجى تسجيل الدخول بحساب ولي الأمر نفسه');
  }
  return collection(db, 'users', user.uid, 'children', CHILD_ID, 'sessions');
}

export async function allocateSessionId(expectedUid: string): Promise<string> {
  return doc(await getSessionsRef(expectedUid)).id;
}

/** Write a single document; reuse the same ID after a failed or uncertain response. */
export async function saveSession(results: SessionPayload, options?: { sessionId: string; expectedUid: string }) {
  const sessionsRef = await getSessionsRef(options?.expectedUid);
  const session = options ? doc(sessionsRef, options.sessionId) : doc(sessionsRef);
  await setDoc(session, { ...results, createdAt: serverTimestamp() });
  return session.id;
}

export async function getResults() {
  const sessionsRef = await getSessionsRef();
  const snapshot = await getDocs(query(sessionsRef, orderBy('createdAt', 'desc'), limit(4)));
  if (snapshot.empty) return null;

  const sessions = snapshot.docs.map(document => document.data());
  const latest = sessions[0];
  const previous = sessions[1];
  const improvement = previous ? Number(latest.accuracy) - Number(previous.accuracy) : null;
  const accuracyHistory = [...sessions].reverse().map(session => Number(session.accuracy));

  return {
    correctAnswers: Number(latest.correctAnswers),
    wrongAnswers: Number(latest.wrongAnswers),
    completedActivities: Number(latest.completedActivities),
    totalActivities: Number(latest.totalActivities),
    duration: Number(latest.duration),
    accuracy: Number(latest.accuracy),
    improvement,
    accuracyHistory,
  };
}
