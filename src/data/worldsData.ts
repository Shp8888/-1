import type { LearningWorldId, LevelTier, WorldMeta } from '../types/madarek';

export const WORLDS: WorldMeta[] = [
  {
    id: 'letters',
    title: 'عالم الحروف',
    subtitle: 'من الألف إلى الياء بأصوات وكلمات',
    description: 'تعلّم نطق الحروف العربية وتمييز الحروف المتشابهة بالصورة والصوت واللعب.',
    emoji: '📚',
    bgClass: 'bg-[#FDF2EB]',
    borderClass: 'border-[#ECD7C6]',
    accentColor: '#C97B4A',
    ageRange: '4 - 8 سنوات',
    recommendedGames: ['flashcards', 'choice', 'listen', 'wordPicture', 'oddOneOut'],
  },
  {
    id: 'numbers',
    title: 'عالم الأرقام',
    subtitle: 'العد والجمع والطرح من 0 إلى 100',
    description: 'اكتشف الأرقام مع الصور، طابق الكميات، ورتّب الأعداد بخطوات هادئة.',
    emoji: '🔢',
    bgClass: 'bg-[#EEF4EF]',
    borderClass: 'border-[#C7D9CD]',
    accentColor: '#5E7F69',
    ageRange: '4 - 11 سنة',
    recommendedGames: ['flashcards', 'choice', 'order', 'match', 'pattern'],
  },
  {
    id: 'colors',
    title: 'عالم الألوان',
    subtitle: 'الألوان الأساسية والثانوية والتلوين',
    description: 'تعرّف على الألوان وأسمائها، امزجها لتصنع ألواناً جديدة، ولوّن رسومات جميلة.',
    emoji: '🎨',
    bgClass: 'bg-[#FBF6E6]',
    borderClass: 'border-[#E8D8A9]',
    accentColor: '#C9962B',
    ageRange: '4 - 7 سنوات',
    recommendedGames: ['flashcards', 'choice', 'listen', 'match', 'pattern'],
  },
  {
    id: 'shapes',
    title: 'عالم الأشكال',
    subtitle: 'الدائرة والمربع والمثلث وخصائصها',
    description: 'استكشف الأشكال الهندسية وعدد أضلاعها واكتشف الشكل المختلف وأكمل الأنماط.',
    emoji: '🔷',
    bgClass: 'bg-[#EDF4F8]',
    borderClass: 'border-[#C9DCE7]',
    accentColor: '#4A7C9D',
    ageRange: '4 - 9 سنوات',
    recommendedGames: ['flashcards', 'oddOneOut', 'match', 'pattern', 'trueFalse'],
  },
  {
    id: 'animals',
    title: 'عالم الحيوانات',
    subtitle: 'أصوات الحيوانات وبيئاتها الطبيعية',
    description: 'استمع إلى أصوات الحيوانات وصنّفها بين الأليفة والبرية والبحرية والطيور.',
    emoji: '🦁',
    bgClass: 'bg-[#F4F2FA]',
    borderClass: 'border-[#D9D2EC]',
    accentColor: '#6D5E9D',
    ageRange: '4 - 10 سنوات',
    recommendedGames: ['flashcards', 'listen', 'wordPicture', 'memory', 'trueFalse'],
  },
  {
    id: 'science',
    title: 'عالم العلوم والاكتشاف',
    subtitle: 'الفضاء والنباتات والماء وتجارب آمنة',
    description: 'معلومات علمية ممتعة متدرجة العمر مع تجارب افتراضية تفاعلية آمنة.',
    emoji: '🌱',
    bgClass: 'bg-[#F1F6F0]',
    borderClass: 'border-[#CADBCC]',
    accentColor: '#4F7E5B',
    ageRange: '5 - 11 سنة',
    recommendedGames: ['flashcards', 'choice', 'trueFalse', 'order', 'match'],
  },
];

export interface ArabicLetterItem {
  letter: string;
  name: string;
  soundCue: string;
  word: string;
  wordEmoji: string;
  similarGroup: string[];
  level: LevelTier;
}

export const ARABIC_LETTERS: ArabicLetterItem[] = [
  { letter: 'أ', name: 'أَلِف', soundCue: 'أَ — أَرْنَب', word: 'أَرْنَب', wordEmoji: '🐰', similarGroup: ['أ', 'إ', 'آ'], level: 'beginner' },
  { letter: 'ب', name: 'بَاء', soundCue: 'بَ — بَطَّة', word: 'بَطَّة', wordEmoji: '🦆', similarGroup: ['ب', 'ت', 'ث'], level: 'beginner' },
  { letter: 'ت', name: 'تَاء', soundCue: 'تُ — تُفَّاح', word: 'تُفَّاح', wordEmoji: '🍎', similarGroup: ['ب', 'ت', 'ث'], level: 'beginner' },
  { letter: 'ث', name: 'ثَاء', soundCue: 'ثَ — ثَعْلَب', word: 'ثَعْلَب', wordEmoji: '🦊', similarGroup: ['ب', 'ت', 'ث'], level: 'beginner' },
  { letter: 'ج', name: 'جِيم', soundCue: 'جَ — جَمَل', word: 'جَمَل', wordEmoji: '🐪', similarGroup: ['ج', 'ح', 'خ'], level: 'beginner' },
  { letter: 'ح', name: 'حَاء', soundCue: 'حِ — حِصَان', word: 'حِصَان', wordEmoji: '🐴', similarGroup: ['ج', 'ح', 'خ'], level: 'beginner' },
  { letter: 'خ', name: 'خَاء', soundCue: 'خَ — خَرُوف', word: 'خَرُوف', wordEmoji: '🐑', similarGroup: ['ج', 'ح', 'خ'], level: 'beginner' },
  { letter: 'د', name: 'دَال', soundCue: 'دُ — دُبّ', word: 'دُبّ', wordEmoji: '🐻', similarGroup: ['د', 'ذ'], level: 'beginner' },
  { letter: 'ذ', name: 'ذَال', soundCue: 'ذُ — ذُرَة', word: 'ذُرَة', wordEmoji: '🌽', similarGroup: ['د', 'ذ'], level: 'intermediate' },
  { letter: 'ر', name: 'رَاء', soundCue: 'رُ — رُمَّان', word: 'رُمَّان', wordEmoji: '🍇', similarGroup: ['ر', 'ز'], level: 'beginner' },
  { letter: 'ز', name: 'زَاي', soundCue: 'زَ — زَرَافَة', word: 'زَرَافَة', wordEmoji: '🦒', similarGroup: ['ر', 'ز'], level: 'intermediate' },
  { letter: 'س', name: 'سِين', soundCue: 'سَ — سَمَكَة', word: 'سَمَكَة', wordEmoji: '🐟', similarGroup: ['س', 'ش'], level: 'beginner' },
  { letter: 'ش', name: 'شِين', soundCue: 'شَ — شَمْس', word: 'شَمْس', wordEmoji: '☀️', similarGroup: ['س', 'ش'], level: 'beginner' },
  { letter: 'ص', name: 'صَاد', soundCue: 'صَ — صَقْر', word: 'صَقْر', wordEmoji: '🦅', similarGroup: ['ص', 'ض'], level: 'intermediate' },
  { letter: 'ض', name: 'ضَاد', soundCue: 'ضِ — ضِفْدَع', word: 'ضِفْدَع', wordEmoji: '🐸', similarGroup: ['ص', 'ض'], level: 'intermediate' },
  { letter: 'ط', name: 'طَاء', soundCue: 'طَ — طَائِرَة', word: 'طَائِرَة', wordEmoji: '✈️', similarGroup: 'ط ظ'.split(' '), level: 'intermediate' },
  { letter: 'ظ', name: 'ظَاء', soundCue: 'ظَ — ظَرْف', word: 'ظَرْف', wordEmoji: '✉️', similarGroup: ['ط', 'ظ'], level: 'advanced' },
  { letter: 'ع', name: 'عَيْن', soundCue: 'عِ — عِنَب', word: 'عِنَب', wordEmoji: '🍇', similarGroup: ['ع', 'غ'], level: 'intermediate' },
  { letter: 'غ', name: 'غَيْن', soundCue: 'غَ — غَزَال', word: 'غَزَال', wordEmoji: '🦌', similarGroup: ['ع', 'غ'], level: 'advanced' },
  { letter: 'ف', name: 'فَاء', soundCue: 'فِ — فِيل', word: 'فِيل', wordEmoji: '🐘', similarGroup: ['ف', 'ق'], level: 'beginner' },
  { letter: 'ق', name: 'قَاف', soundCue: 'قَ — قَمَر', word: 'قَمَر', wordEmoji: '🌙', similarGroup: ['ف', 'ق'], level: 'intermediate' },
  { letter: 'ك', name: 'كَاف', soundCue: 'كِ — كِتَاب', word: 'كِتَاب', wordEmoji: '📘', similarGroup: ['ك', 'ل'], level: 'beginner' },
  { letter: 'ل', name: 'لَام', soundCue: 'لَ — لَيْمُون', word: 'لَيْمُون', wordEmoji: '🍋', similarGroup: ['ك', 'ل'], level: 'beginner' },
  { letter: 'م', name: 'مِيم', soundCue: 'مَ — مَوْز', word: 'مَوْز', wordEmoji: '🍌', similarGroup: ['م', 'ن'], level: 'beginner' },
  { letter: 'ن', name: 'نُون', soundCue: 'نَ — نَحْلَة', word: 'نَحْلَة', wordEmoji: '🐝', similarGroup: ['ب', 'ن'], level: 'beginner' },
  { letter: 'هـ', name: 'هَاء', soundCue: 'هِ — هِلَال', word: 'هِلَال', wordEmoji: ' Crescent', similarGroup: ['هـ', 'ة'], level: 'advanced' },
  { letter: 'و', name: 'وَاو', soundCue: 'وَ — وَرْدَة', word: 'وَرْدَة', wordEmoji: '🌸', similarGroup: ['و', 'ؤ'], level: 'beginner' },
  { letter: 'ي', name: 'يَاء', soundCue: 'يَ — يَد', word: 'يَد', wordEmoji: '✋', similarGroup: ['ي', 'ى'], level: 'beginner' },
];
// Fix emoji for هـ cleanly
ARABIC_LETTERS[25].wordEmoji = '🌙';

export const SIMILAR_LETTER_SETS: { id: string; title: string; letters: string[]; tip: string }[] = [
  { id: 'baa', title: 'عائلة الباء', letters: ['ب', 'ت', 'ث'], tip: 'الباء نقطة تحتها، التاء نقطتان فوقها، والثاء ثلاث نقاط!' },
  { id: 'jeem', title: 'عائلة الجيم', letters: ['ج', 'ح', 'خ'], tip: 'الجيم في بطنها نقطة، الحاء بدون نقاط، والخاء فوق رأسها نقطة!' },
  { id: 'dal', title: 'الدال والذال', letters: ['د', 'ذ'], tip: 'الذال تشبه الدال لكن فوقها نقطة صغيرة!' },
  { id: 'raa', title: 'الراء والزاي', letters: ['ر', 'ز'], tip: 'الزاي فوقها نقطة وتصدر صوت النحلة!' },
  { id: 'seen', title: 'السين والشين', letters: ['س', 'ش'], tip: 'السين بلا نقاط، والشين فوقها ثلاث نقاط كالشمس!' },
  { id: 'saad', title: 'الصاد والضاد', letters: ['ص', 'ض'], tip: 'الضاد تشبه الصاد لكن فوقها نقطة!' },
  { id: 'taa', title: 'الطاء والظاء', letters: ['ط', 'ظ'], tip: 'الظاء فوقها نقطة وتميّزها بسهولة!' },
  { id: 'ain', title: 'العين والغين', letters: ['ع', 'غ'], tip: 'الغين فوقها نقطة مثل الغيمة!' },
  { id: 'faa', title: 'الفاء والقاف', letters: ['ف', 'ق'], tip: 'الفاء بنقطة واحدة، والقاف بنقطتين!' },
];

export interface NumberItem {
  value: number;
  word: string;
  emoji: string;
  level: LevelTier;
}

const ONES_WORDS = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
const TENS_WORDS: Record<number, string> = {
  10: 'عشرة',
  20: 'عشرون',
  30: 'ثلاثون',
  40: 'أربعون',
  50: 'خمسون',
  60: 'ستون',
  70: 'سبعون',
  80: 'ثمانون',
  90: 'تسعون',
  100: 'مئة',
};

export function numberToArabicWord(n: number): string {
  if (n <= 10) return ONES_WORDS[n] ?? String(n);
  if (n === 11) return 'أحد عشر';
  if (n === 12) return 'اثنا عشر';
  if (n < 20) return `${ONES_WORDS[n - 10]} عشر`;
  if (TENS_WORDS[n]) return TENS_WORDS[n];
  const tens = Math.floor(n / 10) * 10;
  const ones = n % 10;
  return `${ONES_WORDS[ones]} و${TENS_WORDS[tens]}`;
}

export const STARTER_NUMBERS: NumberItem[] = Array.from({ length: 11 }, (_, i) => ({
  value: i,
  word: ONES_WORDS[i],
  emoji: ['⭕', '🍎', '🌟', '🍓', '🌼', '🐟', '🎈', '🍀', '🍇', '🦋', '🌸'][i],
  level: 'beginner' as LevelTier,
}));

export const TENS_NUMBERS: NumberItem[] = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((v) => ({
  value: v,
  word: TENS_WORDS[v],
  emoji: '⭐',
  level: v <= 50 ? 'intermediate' : 'advanced',
}));

export interface ColorItem {
  id: string;
  name: string;
  hex: string;
  kind: 'primary' | 'secondary' | 'neutral';
  example: string;
  emoji: string;
  mixFormula?: string;
}

export const COLORS_DATA: ColorItem[] = [
  { id: 'red', name: 'أحمر', hex: '#D9534F', kind: 'primary', example: 'مثل التفاحة', emoji: '🍎' },
  { id: 'blue', name: 'أزرق', hex: '#3B7EB5', kind: 'primary', example: 'مثل السماء والبحر', emoji: '🌊' },
  { id: 'yellow', name: 'أصفر', hex: '#F0C040', kind: 'primary', example: 'مثل الشمس والموز', emoji: '☀️' },
  { id: 'green', name: 'أخضر', hex: '#5E9C67', kind: 'secondary', example: 'مثل أوراق الشجر', emoji: '🌿', mixFormula: 'أزرق + أصفر = أخضر' },
  { id: 'orange', name: 'برتقالي', hex: '#E68A3E', kind: 'secondary', example: 'مثل البرتقال والجزر', emoji: '🍊', mixFormula: 'أحمر + أصفر = برتقالي' },
  { id: 'purple', name: 'بنفسجي', hex: '#8367A8', kind: 'secondary', example: 'مثل العنب والزهور', emoji: '🍇', mixFormula: 'أحمر + أزرق = بنفسجي' },
  { id: 'pink', name: 'وردي', hex: '#E28AA5', kind: 'secondary', example: 'مثل الورد الجميل', emoji: '🌸', mixFormula: 'أحمر + أبيض = وردي' },
  { id: 'brown', name: 'بني', hex: '#8D6748', kind: 'neutral', example: 'مثل جذع الشجرة', emoji: '🌳' },
  { id: 'sky', name: 'سماوي', hex: '#6FB7D6', kind: 'secondary', example: 'مثل سماء الصباح', emoji: '☁️', mixFormula: 'أزرق + أبيض = سماوي' },
  { id: 'gray', name: 'رمادي', hex: '#8E99A2', kind: 'neutral', example: 'مثل الغيمة الماطرة', emoji: '🐘', mixFormula: 'أسود + أبيض = رمادي' },
  { id: 'white', name: 'أبيض', hex: '#FFFFFF', kind: 'neutral', example: 'مثل الثلج والحليب', emoji: '❄️' },
  { id: 'black', name: 'أسود', hex: '#28313B', kind: 'neutral', example: 'مثل الليل الهادئ', emoji: '🌑' },
];

export interface ShapeItem {
  id: string;
  name: string;
  sides: number;
  corners: number;
  colorHex: string;
  fact: string;
  example: string;
  emoji: string;
  level: LevelTier;
}

export const SHAPES_DATA: ShapeItem[] = [
  { id: 'circle', name: 'دائرة', sides: 0, corners: 0, colorHex: '#5E9C67', fact: 'شكل مستدير بلا زوايا وبلا أضلاع مستقيمة.', example: 'مثل الكرة والساعة', emoji: '⚽', level: 'beginner' },
  { id: 'square', name: 'مربع', sides: 4, corners: 4, colorHex: '#4A7C9D', fact: 'له 4 أضلاع متساوية في الطول و4 زوايا.', example: 'مثل النافذة والمكعب', emoji: '🪟', level: 'beginner' },
  { id: 'triangle', name: 'مثلث', sides: 3, corners: 3, colorHex: '#E68A3E', fact: 'له 3 أضلاع مستقيمة و3 زوايا.', example: 'مثل شريحة البيتزا والخيمة', emoji: '⛺', level: 'beginner' },
  { id: 'rectangle', name: 'مستطيل', sides: 4, corners: 4, colorHex: '#8367A8', fact: 'له 4 أضلاع، كل ضلعين متقابلين متساويان.', example: 'مثل الباب والكتاب', emoji: '📘', level: 'beginner' },
  { id: 'star', name: 'نجمة', sides: 10, corners: 5, colorHex: '#E8B73E', fact: 'لها 5 رؤوس لامعة تشبه نجوم السماء.', example: 'مثل نجوم الليل', emoji: '⭐', level: 'beginner' },
  { id: 'heart', name: 'قلب', sides: 0, corners: 1, colorHex: '#D96B78', fact: 'شكل منحني يرمز للحب واللطف.', example: 'مثل أوراق بعض النباتات', emoji: '❤️', level: 'beginner' },
  { id: 'oval', name: 'بيضاوي', sides: 0, corners: 0, colorHex: '#6FB7D6', fact: 'يشبه الدائرة لكنه أطول قليلاً.', example: 'مثل البيضة والبطيخ', emoji: '🥚', level: 'intermediate' },
  { id: 'diamond', name: 'معيّن', sides: 4, corners: 4, colorHex: '#D97B4A', fact: 'له 4 أضلاع متساوية وشكله يشبه الطائرة الورقية.', example: 'مثل الطائرة الورقية', emoji: '🪁', level: 'intermediate' },
  { id: 'pentagon', name: 'خماسي', sides: 5, corners: 5, colorHex: '#5E7F69', fact: 'مضلع له 5 أضلاع و5 زوايا.', example: 'مثل بيت صغير بسقف', emoji: '🏠', level: 'advanced' },
  { id: 'hexagon', name: 'سداسي', sides: 6, corners: 6, colorHex: '#4F7E8C', fact: 'له 6 أضلاع متساوية مثل خلية النحل.', example: 'مثل خلية النحل', emoji: '🍯', level: 'advanced' },
];

export type AnimalHabitat = 'domestic' | 'wild' | 'sea' | 'birds';

export interface AnimalItem {
  id: string;
  name: string;
  emoji: string;
  habitat: AnimalHabitat;
  habitatLabel: string;
  soundId: string;
  soundLabel: string;
  fact: string;
  level: LevelTier;
}

export const ANIMALS_DATA: AnimalItem[] = [
  { id: 'cat', name: 'قطة', emoji: '🐱', habitat: 'domestic', habitatLabel: 'أليف', soundId: 'cat', soundLabel: 'مواء', fact: 'تحب النظافة واللعب، وتصدر صوت خُرخُرة عند السعادة.', level: 'beginner' },
  { id: 'dog', name: 'كلب', emoji: '🐶', habitat: 'domestic', habitatLabel: 'أليف', soundId: 'dog', soundLabel: 'نباح', fact: 'حيوان وفيّ وذكي يحب مساعدة الإنسان.', level: 'beginner' },
  { id: 'sheep', name: 'خروف', emoji: '🐑', habitat: 'domestic', habitatLabel: 'أليف', soundId: 'sheep', soundLabel: 'ثغاء', fact: 'يعطينا الصوف الدافئ ويعيش في المزرعة.', level: 'beginner' },
  { id: 'cow', name: 'بقرة', emoji: '🐮', habitat: 'domestic', habitatLabel: 'أليف', soundId: 'cow', soundLabel: 'خوار', fact: 'تعطينا الحليب المفيد لتقوية عظامنا.', level: 'beginner' },
  { id: 'lion', name: 'أسد', emoji: '🦁', habitat: 'wild', habitatLabel: 'بري', soundId: 'lion', soundLabel: 'زئير', fact: 'يعيش في السهول العشبية ويُسمى ملك الغابة.', level: 'beginner' },
  { id: 'elephant', name: 'فيل', emoji: '🐘', habitat: 'wild', habitatLabel: 'بري', soundId: 'elephant', soundLabel: 'نهيم', fact: 'أكبر حيوان على اليابسة وله خرطوم طويل ذكي.', level: 'beginner' },
  { id: 'frog', name: 'ضفدع', emoji: '🐸', habitat: 'wild', habitatLabel: 'بري/مائي', soundId: 'frog', soundLabel: 'نقيق', fact: 'يعيش في الماء وعلى اليابسة ويقفز بعيداً.', level: 'intermediate' },
  { id: 'whale', name: 'حوت', emoji: '🐋', habitat: 'sea', habitatLabel: 'بحري', soundId: 'whale', soundLabel: 'غناء بحري', fact: 'أكبر مخلوق في المحيط ويتنفس الهواء فوق الماء.', level: 'intermediate' },
  { id: 'dolphin', name: 'دولفين', emoji: '🐬', habitat: 'sea', habitatLabel: 'بحري', soundId: 'dolphin', soundLabel: 'صفير لطيف', fact: 'حيوان بحري ذكي جداً وودود يعيش في مجموعات.', level: 'beginner' },
  { id: 'bird', name: 'عصفور', emoji: '🐦', habitat: 'birds', habitatLabel: 'طائر', soundId: 'bird', soundLabel: 'زقزقة', fact: 'يبني عشه على الأشجار ويغرد في الصباح.', level: 'beginner' },
  { id: 'duck', name: 'بطة', emoji: '🦆', habitat: 'birds', habitatLabel: 'طائر/مائي', soundId: 'duck', soundLabel: 'بطبطة', fact: 'لها قدمان مسطحتان تساعدانها على السباحة بسهولة.', level: 'beginner' },
  { id: 'bee', name: 'نحلة', emoji: '🐝', habitat: 'wild', habitatLabel: 'حشرة مفيدة', soundId: 'bee', soundLabel: 'طنين', fact: 'تصنع العسل اللذيذ وتساعد الأزهار على النمو.', level: 'intermediate' },
];

export interface ScienceTopic {
  id: string;
  title: string;
  emoji: string;
  ageRange: string;
  level: LevelTier;
  summary: string;
  cards: { title: string; detail: string; emoji: string }[];
}

export const SCIENCE_TOPICS: ScienceTopic[] = [
  {
    id: 'senses',
    title: 'الحواس الخمس',
    emoji: '👀',
    ageRange: '4 - 7 سنوات',
    level: 'beginner',
    summary: 'نكتشف العالم من حولنا عبر خمس حواس رائعة.',
    cards: [
      { title: 'البصر', detail: 'نرى الألوان والأشكال والأحجام بأعيننا.', emoji: '👁️' },
      { title: 'السمع', detail: 'نسمع الأصوات والموسيقى والكلام بأذنينا.', emoji: '👂' },
      { title: 'الشم', detail: 'نشم روائح الأزهار والطعام بأنفنا.', emoji: '👃' },
      { title: 'التذوق', detail: 'نتذوق الحلو والحامض والمالح بلساننا.', emoji: '👅' },
      { title: 'اللمس', detail: 'نشعر بالناعم والخشن والدافئ بجلدنا وأيدينا.', emoji: '✋' },
    ],
  },
  {
    id: 'body',
    title: 'جسم الإنسان وأعضاؤه',
    emoji: '🫀',
    ageRange: '6 - 11 سنة',
    level: 'intermediate',
    summary: 'لكل عضو في أجسامنا وظيفة مهمة تحافظ على حياتنا.',
    cards: [
      { title: 'الدماغ', detail: 'يساعدنا على التفكير والتعلم والتذكر والشعور.', emoji: '🧠' },
      { title: 'القلب', detail: 'يضخ الدم بلطف إلى كل أجزاء الجسم دون توقف.', emoji: '❤️' },
      { title: 'الرئتان', detail: 'تساعداننا على التنفس وأخذ الهواء النقي.', emoji: '🫁' },
      { title: 'المعدة', detail: 'تهضم الطعام لتمنحنا الطاقة للعب والتعلم.', emoji: '🍽️' },
    ],
  },
  {
    id: 'plants',
    title: 'النباتات وكيف تنمو',
    emoji: '🌱',
    ageRange: '5 - 9 سنوات',
    level: 'beginner',
    summary: 'تحتاج البذرة الصغيرة إلى الماء والشمس والتربة والهواء لتنمو.',
    cards: [
      { title: 'البذرة', detail: 'بداية حياة النبات داخل التربة الدافئة.', emoji: '🌰' },
      { title: 'الجذور', detail: 'تشرب الماء وتمسك النبات جيداً في الأرض.', emoji: '🪴' },
      { title: 'الساق والأوراق', detail: 'تستقبل ضوء الشمس لتصنع غذاء النبات.', emoji: '🌿' },
      { title: 'الزهرة', detail: 'أجمل جزء في النبات وتنتج بذوراً جديدة.', emoji: '🌻' },
    ],
  },
  {
    id: 'space',
    title: 'الفضاء والكواكب',
    emoji: '🪐',
    ageRange: '6 - 11 سنة',
    level: 'intermediate',
    summary: 'تدور كواكب مجموعتنا الشمسية حول نجمنا الجميل: الشمس.',
    cards: [
      { title: 'الشمس', detail: 'نجم مضيء يمنح الأرض الضوء والدفء.', emoji: '☀️' },
      { title: 'الأرض', detail: 'كوكبنا الأزرق الجميل الذي نعيش عليه.', emoji: '🌍' },
      { title: 'القمر', detail: 'يدور حول الأرض ويعكس ضوء الشمس ليلاً.', emoji: '🌙' },
      { title: 'زحل', detail: 'كوكب مشهور بحلقاته اللامعة الجميلة.', emoji: '🪐' },
      { title: 'المريخ', detail: 'يُسمى الكوكب الأحمر بسبب لون تربته.', emoji: '🔴' },
    ],
  },
  {
    id: 'weather',
    title: 'الطقس والفصول الأربعة',
    emoji: '🌦️',
    ageRange: '5 - 9 سنوات',
    level: 'beginner',
    summary: 'يتغير الطقس خلال السنة في أربعة فصول متتالية.',
    cards: [
      { title: 'الربيع', detail: 'تتفتح الأزهار ويصبح الجو لطيفاً ومعتدلاً.', emoji: '🌸' },
      { title: 'الصيف', detail: 'تسطع الشمس وتطول ساعات النهار.', emoji: '☀️' },
      { title: 'الخريف', detail: 'تتساقط أوراق بعض الأشجار ويعتدل الهواء.', emoji: '🍂' },
      { title: 'الشتاء', detail: 'يبرد الجو وتهطل الأمطار وأحياناً الثلوج.', emoji: '❄️' },
    ],
  },
  {
    id: 'water',
    title: 'الماء ودورة الماء',
    emoji: '💧',
    ageRange: '7 - 11 سنة',
    level: 'advanced',
    summary: 'يسافر الماء في رحلة دائرية بين البحر والسماء والأرض.',
    cards: [
      { title: 'التبخر', detail: 'تدفئ الشمس ماء البحر فيصعد بخاراً خفيفاً إلى الأعلى.', emoji: '💨' },
      { title: 'التكاثف', detail: 'يبرد البخار في السماء فيتجمع مكوناً الغيوم.', emoji: '☁️' },
      { title: 'الهطول', detail: 'عندما تثقل الغيوم ينزل الماء مطراً يروي الأرض.', emoji: '🌧️' },
      { title: 'التجمع', detail: 'يعود المطر إلى الأنهار والبحار لتبدأ الرحلة من جديد.', emoji: '🌊' },
    ],
  },
  {
    id: 'habitats',
    title: 'البيئات الطبيعية',
    emoji: '🏜️',
    ageRange: '6 - 10 سنوات',
    level: 'intermediate',
    summary: 'لكل كائن حي بيئة تناسب غذاءه وطريقة عيشه.',
    cards: [
      { title: 'الصحراء', detail: 'حارة وجافة، ويعيش فيها الجمل والنخل والصبار.', emoji: '🐪' },
      { title: 'الغابة', detail: 'مليئة بالأشجار والأمطار وتأوي الكثير من الحيوانات.', emoji: '🌳' },
      { title: 'المحيط', detail: 'مياه واسعة تعيش فيها الأسماك والحيتان والشعاب.', emoji: '🌊' },
      { title: 'القطب البارد', detail: 'مغطى بالثلوج ويعيش فيه الدب القطبي والبطريق.', emoji: '🐧' },
    ],
  },
];

export function getWorldMeta(id: LearningWorldId): WorldMeta {
  return WORLDS.find((w) => w.id === id) || WORLDS[0];
}
