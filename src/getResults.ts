import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "./firebase";

type Results = {
  correctAnswers: number;
  wrongAnswers: number;
  completedActivities: number;
  totalActivities: number;
  duration: number;
  accuracy: number;
};

async function getSessionsRef() {
  await auth.authStateReady();

  const user = auth.currentUser;

  if (!user || user.isAnonymous) {
    throw new Error("يرجى تسجيل الدخول بحساب ولي الأمر");
  }

  return collection(
    db,
    "users",
    user.uid,
    "children",
    "child_001",
    "sessions"
  );
}

export async function saveSession(results: Results) {
  const sessionsRef = await getSessionsRef();

  const session = await addDoc(sessionsRef, {
    ...results,
    createdAt: serverTimestamp(),
  });

  console.log("تم حفظ الجلسة بنجاح");

  return session.id;
}

export async function getResults() {
  const sessionsRef = await getSessionsRef();

  const q = query(
    sessionsRef,
    orderBy("createdAt", "desc"),
    limit(4)
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const sessions = snapshot.docs.map(
    (document) => document.data()
  );

  const latest = sessions[0];
  const previous = sessions[1];

  const improvement = previous
    ? Number(latest.accuracy) - Number(previous.accuracy)
    : null;

  const accuracyHistory = [...sessions]
    .reverse()
    .map((session) => Number(session.accuracy));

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