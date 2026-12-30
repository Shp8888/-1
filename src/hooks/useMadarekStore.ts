import { useCallback, useEffect, useState } from 'react';
import type { ActivityResultRecord } from '../contracts/teamContracts';
import { BADGES } from '../data/badgesData';
import { clearActivityResults } from '../services/activityResultService';
import type {
  ChildProfile,
  LearningWorldId,
  MadarekStoreStats,
  MascotId,
  SessionSummary,
} from '../types/madarek';

const STORAGE_KEY_PROFILE = 'madarek_profile_v1';
const STORAGE_KEY_STATS = 'madarek_stats_v1';

const DEFAULT_PROFILE: ChildProfile = {
  name: 'بطل مدارك',
  age: 7,
  stage: 'primary',
  notes: '',
  mascot: 'shams',
  speechRate: 0.85,
  soundEffects: true,
  voiceEnabled: true,
  adaptiveEnabled: true,
  responsePace: 'calm',
  displayTheme: 'default',
  reduceMotion: false,
  sensoryFlags: {
    loudSounds: false,
    visualClutter: false,
    fastEffects: false,
  },
  preferredModalities: ['audio', 'visual', 'tactile'],
  focusWorlds: ['letters', 'numbers', 'science'],
  interests: ['الألعاب', 'الطبيعة', 'الألوان'],
};

function getTodayKey(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

const DEFAULT_STATS: MadarekStoreStats = {
  stars: 0,
  totalActivitiesCompleted: 0,
  totalCorrect: 0,
  totalWrong: 0,
  totalHintsUsed: 0,
  worldsVisited: ['letters'],
  gameTypesPlayed: [],
  experimentsCompleted: 0,
  coloringSavedCount: 0,
  calmBreaksUsed: 0,
  hintStageCounts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  modalityScore: { audio: 1, visual: 1, tactile: 1 },
  worldProgress: {
    letters: 0,
    numbers: 0,
    colors: 0,
    shapes: 0,
    animals: 0,
    science: 0,
  },
  skills: {},
  sessions: [],
  dailyLogs: Array.from({ length: 7 }, (_, i) => ({
    dateKey: getTodayKey(i - 6),
    activitiesCount: 0,
    correctCount: 0,
    minutesSpent: 0,
  })),
  unlockedBadges: [],
  unlockedMascots: ['shams', 'noor'],
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return { ...fallback, ...(JSON.parse(raw) as Partial<T>) };
  } catch {
    return fallback;
  }
}

export function useMadarekStore() {
  const [profile, setProfile] = useState<ChildProfile>(() =>
    safeParse(typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY_PROFILE) : null, DEFAULT_PROFILE)
  );
  const [stats, setStats] = useState<MadarekStoreStats>(() =>
    safeParse(typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY_STATS) : null, DEFAULT_STATS)
  );
  const [newlyUnlockedBadge, setNewlyUnlockedBadge] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
    } catch {
      // ignore quota issues
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(stats));
    } catch {
      // ignore quota issues
    }
  }, [stats]);

  // Apply display theme & reduced motion classes cleanly to <html>
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('calm-mode', profile.displayTheme === 'calm');
    html.classList.toggle('high-contrast', profile.displayTheme === 'highContrast');
    html.classList.toggle(
      'reduce-motion',
      profile.reduceMotion || profile.sensoryFlags.fastEffects
    );
  }, [profile.displayTheme, profile.reduceMotion, profile.sensoryFlags.fastEffects]);

  const applyUnlockChecks = useCallback((next: MadarekStoreStats): MadarekStoreStats => {
    const nextBadges = [...next.unlockedBadges];
    for (const badge of BADGES) {
      if (!nextBadges.includes(badge.id) && badge.unlockCheck(next)) {
        nextBadges.push(badge.id);
        setNewlyUnlockedBadge(badge.title);
      }
    }
    const nextMascots: MascotId[] = [...next.unlockedMascots];
    if (next.stars >= 10 && !nextMascots.includes('najm')) nextMascots.push('najm');
    if (next.stars >= 20 && !nextMascots.includes('qamar')) nextMascots.push('qamar');
    return { ...next, unlockedBadges: nextBadges, unlockedMascots: nextMascots };
  }, []);

  const updateProfile = useCallback((patch: Partial<ChildProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const visitWorld = useCallback((worldId: LearningWorldId) => {
    setStats((prev) => {
      if (prev.worldsVisited.includes(worldId)) return prev;
      return applyUnlockChecks({
        ...prev,
        worldsVisited: [...prev.worldsVisited, worldId],
      });
    });
  }, [applyUnlockChecks]);

  const recordSkillAttempt = useCallback(
    (
      worldId: LearningWorldId,
      skillKey: string,
      skillLabel: string,
      isCorrect: boolean,
      hintsUsed: number,
      modality: 'audio' | 'visual' | 'tactile',
      hintStage: number
    ) => {
      setStats((prev) => {
        const existing = prev.skills[skillKey] || {
          skillKey,
          skillLabel,
          worldId,
          attempts: 0,
          correct: 0,
          hintsUsed: 0,
          lastPracticed: new Date().toISOString(),
          level: 'beginner' as const,
        };
        const nextAttempts = existing.attempts + 1;
        const nextCorrect = existing.correct + (isCorrect ? 1 : 0);
        const accuracy = nextCorrect / Math.max(1, nextAttempts);
        const nextLevel =
          nextAttempts >= 6 && accuracy >= 0.8
            ? 'advanced'
            : nextAttempts >= 3 && accuracy >= 0.6
              ? 'intermediate'
              : 'beginner';

        const nextHintCounts = { ...prev.hintStageCounts };
        nextHintCounts[hintStage] = (nextHintCounts[hintStage] || 0) + 1;

        const nextModality = { ...prev.modalityScore };
        nextModality[modality] += isCorrect ? 2 : 1;

        return {
          ...prev,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
          totalWrong: prev.totalWrong + (isCorrect ? 0 : 1),
          totalHintsUsed: prev.totalHintsUsed + hintsUsed,
          hintStageCounts: nextHintCounts,
          modalityScore: nextModality,
          skills: {
            ...prev.skills,
            [skillKey]: {
              ...existing,
              attempts: nextAttempts,
              correct: nextCorrect,
              hintsUsed: existing.hintsUsed + hintsUsed,
              lastPracticed: new Date().toISOString(),
              level: nextLevel,
            },
          },
        };
      });
    },
    []
  );

  const recordSessionComplete = useCallback(
    (summary: SessionSummary) => {
      setStats((prev) => {
        const worldId = summary.worldId === 'mixed' ? null : summary.worldId;
        const nextProgress = { ...prev.worldProgress };
        if (worldId) {
          nextProgress[worldId] = Math.min(100, (nextProgress[worldId] || 0) + 18);
        }
        const todayKey = getTodayKey();
        const existingLogIdx = prev.dailyLogs.findIndex((l) => l.dateKey === todayKey);
        const nextLogs = [...prev.dailyLogs];
        if (existingLogIdx >= 0) {
          nextLogs[existingLogIdx] = {
            ...nextLogs[existingLogIdx],
            activitiesCount: nextLogs[existingLogIdx].activitiesCount + 1,
            correctCount: nextLogs[existingLogIdx].correctCount + summary.correctCount,
            minutesSpent: Math.max(1, nextLogs[existingLogIdx].minutesSpent + Math.round(summary.durationSec / 60)),
          };
        } else {
          nextLogs.push({
            dateKey: todayKey,
            activitiesCount: 1,
            correctCount: summary.correctCount,
            minutesSpent: Math.max(1, Math.round(summary.durationSec / 60)),
          });
        }

        const nextGameTypes = prev.gameTypesPlayed.includes(summary.gameType)
          ? prev.gameTypesPlayed
          : [...prev.gameTypesPlayed, summary.gameType];

        const nextWorldsVisited =
          worldId && !prev.worldsVisited.includes(worldId)
            ? [...prev.worldsVisited, worldId]
            : prev.worldsVisited;

        return applyUnlockChecks({
          ...prev,
          stars: prev.stars + summary.starsEarned,
          totalActivitiesCompleted: prev.totalActivitiesCompleted + 1,
          worldsVisited: nextWorldsVisited,
          gameTypesPlayed: nextGameTypes,
          worldProgress: nextProgress,
          dailyLogs: nextLogs.slice(-7),
          sessions: [summary, ...prev.sessions].slice(0, 12),
        });
      });
    },
    [applyUnlockChecks]
  );

  const recordExperimentComplete = useCallback(() => {
    setStats((prev) =>
      applyUnlockChecks({
        ...prev,
        experimentsCompleted: prev.experimentsCompleted + 1,
        stars: prev.stars + 3,
        worldProgress: {
          ...prev.worldProgress,
          science: Math.min(100, (prev.worldProgress.science || 0) + 15),
        },
      })
    );
  }, [applyUnlockChecks]);

  const recordColoringComplete = useCallback(() => {
    setStats((prev) =>
      applyUnlockChecks({
        ...prev,
        coloringSavedCount: prev.coloringSavedCount + 1,
        stars: prev.stars + 2,
        worldProgress: {
          ...prev.worldProgress,
          colors: Math.min(100, (prev.worldProgress.colors || 0) + 15),
        },
      })
    );
  }, [applyUnlockChecks]);

  const recordCalmBreak = useCallback(() => {
    setStats((prev) =>
      applyUnlockChecks({
        ...prev,
        calmBreaksUsed: prev.calmBreaksUsed + 1,
      })
    );
  }, [applyUnlockChecks]);

  const clearNewlyUnlockedBadge = useCallback(() => setNewlyUnlockedBadge(null), []);

  const recordAdaptiveResult = useCallback(
    (record: ActivityResultRecord) => {
      const durationSec = Math.max(1, Math.round(record.response_time_ms / 1000));
      recordSkillAttempt(
        record.world_id,
        record.skill_key,
        record.skill_label,
        record.wrong_attempts === 0,
        record.hints_used,
        record.final_mode === 'drag_and_drop' ? 'tactile' : 'visual',
        record.switched_automatically ? 4 : record.hints_used > 0 ? 2 : 1
      );
      recordSessionComplete({
        id: record.activity_id,
        dateIso: record.completed_at,
        worldId: record.world_id,
        gameType: record.final_mode === 'drag_and_drop' ? 'match' : 'choice',
        gameTitle:
          record.final_mode === 'drag_and_drop'
            ? 'العد بالتفاحات ← السحب والإفلات (5←6)'
            : 'العد البصري بالتفاحات (5)',
        totalQuestions: 1,
        correctCount: record.correct_count,
        wrongCount: record.wrong_attempts,
        durationSec,
        hintsTriggered: record.hints_used,
        maxHintStage: record.switched_automatically ? 4 : Math.max(1, record.hints_used + 1),
        starsEarned: 3,
      });
    },
    [recordSkillAttempt, recordSessionComplete]
  );

  const resetAllData = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
    setStats(DEFAULT_STATS);
    clearActivityResults();
    try {
      window.localStorage.removeItem(STORAGE_KEY_PROFILE);
      window.localStorage.removeItem(STORAGE_KEY_STATS);
    } catch {
      // ignore
    }
  }, []);

  const overallProgress = Math.round(
    (Object.values(stats.worldProgress).reduce((a, b) => a + b, 0) / 600) * 100
  );

  return {
    profile,
    stats,
    overallProgress,
    newlyUnlockedBadge,
    clearNewlyUnlockedBadge,
    updateProfile,
    visitWorld,
    recordSkillAttempt,
    recordSessionComplete,
    recordAdaptiveResult,
    recordExperimentComplete,
    recordColoringComplete,
    recordCalmBreak,
    resetAllData,
  };
}
