import { router } from 'expo-router';
import { saveSession } from './getResults';

type SessionInput = {
  correctAnswers: number;
  wrongAnswers: number;
  completedActivities: number;
  totalActivities: number;
  duration: number;
};

export async function finishSession(data: SessionInput) {

  const totalAnswers =
    data.correctAnswers + data.wrongAnswers;

  const accuracy = totalAnswers > 0
    ? Math.round((data.correctAnswers / totalAnswers) * 100)
    : 0;

  await saveSession({
    ...data,
    accuracy,
  });

  router.replace('/progress');
}