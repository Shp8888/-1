import type { BadgeItem } from '../types/madarek';

export const BADGES: BadgeItem[] = [
  {
    id: 'first_step',
    title: 'خطوتي الأولى',
    description: 'أكملت أول نشاط تعليمي في مدارك!',
    icon: '🌱',
    category: 'effort',
    unlockCheck: (s) => s.totalActivitiesCompleted >= 1,
  },
  {
    id: 'keep_trying',
    title: 'مثابرة رائعة',
    description: 'أكملت 5 أنشطة بهدوء واستمرار.',
    icon: '💛',
    category: 'effort',
    unlockCheck: (s) => s.totalActivitiesCompleted >= 5,
  },
  {
    id: 'smart_helper',
    title: 'مستكشف ذكي',
    description: 'استخدمت التلميحات لتتعلم بطريقة جديدة!',
    icon: '💡',
    category: 'effort',
    unlockCheck: (s) => s.totalHintsUsed >= 1,
  },
  {
    id: 'star_collector',
    title: 'جامع النجوم',
    description: 'جمعت 20 نجمة من خلال المحاولة واللعب.',
    icon: '⭐',
    category: 'mastery',
    unlockCheck: (s) => s.stars >= 20,
  },
  {
    id: 'world_explorer',
    title: 'رحّالة العوالم',
    description: 'زرت 3 عوالم تعليمية مختلفة أو أكثر.',
    icon: '🧭',
    category: 'explore',
    unlockCheck: (s) => s.worldsVisited.length >= 3,
  },
  {
    id: 'all_worlds',
    title: 'بطل مدارك',
    description: 'استكشفت جميع العوالم الستة!',
    icon: '🏆',
    category: 'explore',
    unlockCheck: (s) => s.worldsVisited.length >= 6,
  },
  {
    id: 'young_scientist',
    title: 'العالِم الصغير',
    description: 'جرّبت تجربة علمية افتراضية بنجاح.',
    icon: '🧪',
    category: 'explore',
    unlockCheck: (s) => s.experimentsCompleted >= 1,
  },
  {
    id: 'little_artist',
    title: 'الفنان المبدع',
    description: 'لوّنت لوحة جميلة في عالم الألوان.',
    icon: '🎨',
    category: 'explore',
    unlockCheck: (s) => s.coloringSavedCount >= 1,
  },
  {
    id: 'calm_friend',
    title: 'صديق الهدوء',
    description: 'أخذت استراحة تنفس لطيفة عندما احتجت.',
    icon: '🍃',
    category: 'calm',
    unlockCheck: (s) => s.calmBreaksUsed >= 1,
  },
  {
    id: 'game_master',
    title: 'عاشق الألعاب',
    description: 'جرّبت 4 أنواع مختلفة من الألعاب التعليمية.',
    icon: '🧩',
    category: 'mastery',
    unlockCheck: (s) => s.gameTypesPlayed.length >= 4,
  },
];

export const ENCOURAGING_MESSAGES = [
  'أحسنت يا بطل! محاولة رائعة!',
  'ممتاز! أنت تتقدم خطوة جميلة!',
  'رائع جداً! طريقتك في التفكير مميزة!',
  'عمل جميل! كل خطوة تقربك من الإتقان!',
  'نجمة لك! فخورون بمحاولتك المستمرة!',
];

export const GENTLE_TRY_MESSAGES = [
  'محاولة جميلة! لنجرّب بطريقة أخرى معاً.',
  'لا بأس أبداً! خذ وقتك، سنصل للإجابة معاً.',
  'قريب جداً! دعنا ننظر للتلميح بهدوء.',
  'أنت تتعلم بشكل رائع! لنجرب مرة أخرى.',
];
