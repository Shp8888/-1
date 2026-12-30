export type LearningWorldId =
  | 'letters'
  | 'numbers'
  | 'colors'
  | 'shapes'
  | 'animals'
  | 'science';

export type ScreenId =
  | 'home'
  | 'worlds'
  | 'worldDetail'
  | 'games'
  | 'gameSession'
  | 'appleAdaptive'
  | 'rewards'
  | 'profile'
  | 'parentDashboard';

export type GameType =
  | 'choice'
  | 'listen'
  | 'oddOneOut'
  | 'pattern'
  | 'trueFalse'
  | 'match'
  | 'wordPicture'
  | 'order'
  | 'memory'
  | 'flashcards';

export type MascotId = 'shams' | 'noor' | 'najm' | 'qamar';

export type DisplayTheme = 'default' | 'calm' | 'highContrast';

export type ResponsePace = 'calm' | 'medium' | 'fast';

export type Modality = 'audio' | 'visual' | 'text' | 'tactile';

export type EducationStage = 'kg' | 'primary' | 'unspecified';

export type LevelTier = 'beginner' | 'intermediate' | 'advanced';

export interface ChildProfile {
  name: string;
  age: number;
  stage: EducationStage;
  notes: string;
  mascot: MascotId;
  speechRate: number; // 0.65 slow, 0.85 medium, 1.05 fast
  soundEffects: boolean;
  voiceEnabled: boolean;
  adaptiveEnabled: boolean;
  responsePace: ResponsePace;
  displayTheme: DisplayTheme;
  reduceMotion: boolean;
  sensoryFlags: {
    loudSounds: boolean;
    visualClutter: boolean;
    fastEffects: boolean;
  };
  preferredModalities: Modality[];
  focusWorlds: LearningWorldId[];
  interests: string[];
}

export interface AdaptiveHintContent {
  simplerText: string; // Stage 2: simpler slower wording
  visualClue: string; // Stage 3: visual/audio clue text
  visualClueSymbol?: string; // Stage 3: big emoji/symbol clue
  visualDots?: number; // Stage 3: counting dots for numbers
  workedExample: string; // Stage 5: gentle worked explanation
}

export interface QuizOption {
  id: string;
  label: string;
  sublabel?: string;
  visual?: string; // emoji or hex color swatch
  colorHex?: string;
  shapeId?: string;
  isCorrect: boolean;
}

export interface AdaptiveQuestion {
  id: string;
  worldId: LearningWorldId;
  skillKey: string;
  skillLabel: string;
  level: LevelTier;
  prompt: string;
  audioText: string;
  displaySymbol?: string;
  displaySubtext?: string;
  displayColorHex?: string;
  displayShapeId?: string;
  animalSoundId?: string;
  options: QuizOption[];
  hint: AdaptiveHintContent;
  isTrueFalse?: boolean;
}

export interface MatchPair {
  id: string;
  leftLabel: string;
  leftVisual?: string;
  leftColorHex?: string;
  leftShapeId?: string;
  rightLabel: string;
  rightSublabel?: string;
  rightVisual?: string;
  audioText: string;
}

export interface OrderItem {
  id: string;
  label: string;
  visual?: string;
  orderIndex: number;
  audioText: string;
}

export interface MemoryCardItem {
  pairId: string;
  label: string;
  visual: string;
  colorHex?: string;
  audioText: string;
}

export interface FlashcardItem {
  id: string;
  frontPrimary: string;
  frontSub?: string;
  frontVisual?: string;
  frontColorHex?: string;
  frontShapeId?: string;
  backTitle: string;
  backDetail: string;
  backExtra?: string;
  audioText: string;
  animalSoundId?: string;
}

export interface SkillProgress {
  skillKey: string;
  skillLabel: string;
  worldId: LearningWorldId;
  attempts: number;
  correct: number;
  hintsUsed: number;
  lastPracticed: string;
  level: LevelTier;
}

export interface SessionSummary {
  id: string;
  dateIso: string;
  worldId: LearningWorldId | 'mixed';
  gameType: GameType;
  gameTitle: string;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  durationSec: number;
  hintsTriggered: number;
  maxHintStage: number;
  starsEarned: number;
}

export interface DailyActivityLog {
  dateKey: string; // YYYY-MM-DD
  activitiesCount: number;
  correctCount: number;
  minutesSpent: number;
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'effort' | 'mastery' | 'explore' | 'calm';
  unlockCheck: (stats: MadarekStoreStats) => boolean;
}

export interface MadarekStoreStats {
  stars: number;
  totalActivitiesCompleted: number;
  totalCorrect: number;
  totalWrong: number;
  totalHintsUsed: number;
  worldsVisited: LearningWorldId[];
  gameTypesPlayed: GameType[];
  experimentsCompleted: number;
  coloringSavedCount: number;
  calmBreaksUsed: number;
  hintStageCounts: Record<number, number>; // stages 1..5
  modalityScore: {
    audio: number;
    visual: number;
    tactile: number;
  };
  worldProgress: Record<LearningWorldId, number>; // 0..100
  skills: Record<string, SkillProgress>;
  sessions: SessionSummary[];
  dailyLogs: DailyActivityLog[];
  unlockedBadges: string[];
  unlockedMascots: MascotId[];
}

export interface WorldMeta {
  id: LearningWorldId;
  title: string;
  subtitle: string;
  description: string;
  emoji: string;
  bgClass: string;
  borderClass: string;
  accentColor: string;
  ageRange: string;
  recommendedGames: GameType[];
}
