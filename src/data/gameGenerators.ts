import type {
  AdaptiveQuestion,
  FlashcardItem,
  GameType,
  LearningWorldId,
  MatchPair,
  MemoryCardItem,
  OrderItem,
} from '../types/madarek';
import {
  ANIMALS_DATA,
  ARABIC_LETTERS,
  COLORS_DATA,
  numberToArabicWord,
  SCIENCE_TOPICS,
  SHAPES_DATA,
  SIMILAR_LETTER_SETS,
  STARTER_NUMBERS,
  TENS_NUMBERS,
} from './worldsData';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface GameTypeMeta {
  id: GameType;
  title: string;
  subtitle: string;
  emoji: string;
  bgClass: string;
  borderClass: string;
  worlds: LearningWorldId[];
}

export const GAME_TYPES: GameTypeMeta[] = [
  {
    id: 'flashcards',
    title: 'بطاقات اقلب واكتشف',
    subtitle: 'المس البطاقة لتسمع وتكتشف المعلومة',
    emoji: '🃏',
    bgClass: 'bg-[#FDF2EB]',
    borderClass: 'border-[#ECD7C6]',
    worlds: ['letters', 'numbers', 'colors', 'shapes', 'animals', 'science'],
  },
  {
    id: 'choice',
    title: 'اختر الإجابة الصحيحة',
    subtitle: 'أسئلة واضحة مع 5 مراحل تلميح ذكية',
    emoji: '🎯',
    bgClass: 'bg-[#EEF4EF]',
    borderClass: 'border-[#C7D9CD]',
    worlds: ['letters', 'numbers', 'colors', 'shapes', 'animals', 'science'],
  },
  {
    id: 'listen',
    title: 'استمع واختر',
    subtitle: 'درّب أذنيك مع إعادة الصوت ببطء',
    emoji: '🎧',
    bgClass: 'bg-[#EDF4F8]',
    borderClass: 'border-[#C9DCE7]',
    worlds: ['letters', 'numbers', 'colors', 'animals'],
  },
  {
    id: 'match',
    title: 'اسحب وأفلت / صل العناصر',
    subtitle: 'طابق بين عنصرين باللمس أو السحب',
    emoji: '🔗',
    bgClass: 'bg-[#FBF6E6]',
    borderClass: 'border-[#E8D8A9]',
    worlds: ['letters', 'numbers', 'colors', 'shapes', 'animals', 'science'],
  },
  {
    id: 'wordPicture',
    title: 'طابق الصورة مع الكلمة',
    subtitle: 'اربط بين الكلمة المكتوبة وصورتها',
    emoji: '🖼️',
    bgClass: 'bg-[#F4F2FA]',
    borderClass: 'border-[#D9D2EC]',
    worlds: ['letters', 'animals', 'colors', 'shapes'],
  },
  {
    id: 'oddOneOut',
    title: 'اكتشف الاختلاف',
    subtitle: 'ابحث عن العنصر المختلف بهدوء وتركيز',
    emoji: '🔍',
    bgClass: 'bg-[#FDF2EB]',
    borderClass: 'border-[#ECD7C6]',
    worlds: ['letters', 'shapes', 'animals', 'colors'],
  },
  {
    id: 'pattern',
    title: 'أكمل النمط',
    subtitle: 'ما الذي يأتي بعد ذلك في السلسلة؟',
    emoji: '🧩',
    bgClass: 'bg-[#EEF4EF]',
    borderClass: 'border-[#C7D9CD]',
    worlds: ['shapes', 'colors', 'numbers'],
  },
  {
    id: 'order',
    title: 'رتّب العناصر',
    subtitle: 'رتّب الأرقام أو مراحل الطبيعة بالتسلسل',
    emoji: '📶',
    bgClass: 'bg-[#EDF4F8]',
    borderClass: 'border-[#C9DCE7]',
    worlds: ['numbers', 'science', 'letters'],
  },
  {
    id: 'memory',
    title: 'لعبة الذاكرة',
    subtitle: 'اقلب البطاقات وجد الأزواج المتطابقة',
    emoji: '🧠',
    bgClass: 'bg-[#FBF6E6]',
    borderClass: 'border-[#E8D8A9]',
    worlds: ['animals', 'shapes', 'colors', 'letters'],
  },
  {
    id: 'trueFalse',
    title: 'صح أم خطأ',
    subtitle: 'أجب بنعم أو لا مع شرح بسيط وممتع',
    emoji: '✅',
    bgClass: 'bg-[#F1F6F0]',
    borderClass: 'border-[#CADBCC]',
    worlds: ['science', 'animals', 'shapes', 'numbers'],
  },
];

export function getGameMeta(gameType: GameType): GameTypeMeta {
  return GAME_TYPES.find((g) => g.id === gameType) || GAME_TYPES[0];
}

// 1. Flashcards Generator
export function generateFlashcards(worldId: LearningWorldId): FlashcardItem[] {
  switch (worldId) {
    case 'letters':
      return ARABIC_LETTERS.map((l) => ({
        id: `fc-l-${l.letter}`,
        frontPrimary: l.letter,
        frontSub: l.name,
        backTitle: `${l.letter} مثل ${l.word}`,
        backDetail: l.soundCue,
        backExtra: `حروف قريبة في الشكل: ${l.similarGroup.join(' ، ')}`,
        frontVisual: l.wordEmoji,
        audioText: `حرف ${l.name}. ${l.letter} مثل ${l.word}`,
      }));
    case 'numbers':
      return [...STARTER_NUMBERS, ...TENS_NUMBERS].map((n) => ({
        id: `fc-n-${n.value}`,
        frontPrimary: String(n.value),
        frontSub: n.word,
        backTitle: `${n.value} = ${n.word}`,
        backDetail: n.value <= 10 ? (n.value === 0 ? 'لا يوجد أشياء هنا!' : n.emoji.repeat(n.value)) : `عشرات: ${n.word}`,
        audioText: `الرقم ${n.word}`,
      }));
    case 'colors':
      return COLORS_DATA.map((c) => ({
        id: `fc-c-${c.id}`,
        frontPrimary: c.name,
        frontColorHex: c.hex,
        frontSub: c.kind === 'primary' ? 'لون أساسي' : c.kind === 'secondary' ? 'لون ثانوي' : 'لون محايد',
        backTitle: `اللون ${c.name}`,
        backDetail: `${c.emoji} ${c.example}`,
        backExtra: c.mixFormula,
        audioText: `اللون ${c.name}. ${c.example}`,
      }));
    case 'shapes':
      return SHAPES_DATA.map((s) => ({
        id: `fc-s-${s.id}`,
        frontPrimary: s.name,
        frontShapeId: s.id,
        frontColorHex: s.colorHex,
        backTitle: `شكل ${s.name}`,
        backDetail: s.fact,
        backExtra: `${s.emoji} ${s.example} · الأضلاع: ${s.sides}`,
        audioText: `هذا شكل ${s.name}. ${s.fact}`,
      }));
    case 'animals':
      return ANIMALS_DATA.map((a) => ({
        id: `fc-a-${a.id}`,
        frontPrimary: a.name,
        frontVisual: a.emoji,
        frontSub: a.habitatLabel,
        backTitle: `${a.name} (${a.habitatLabel})`,
        backDetail: a.fact,
        backExtra: `صوته: ${a.soundLabel}`,
        audioText: `${a.name}. حيوان ${a.habitatLabel}. ${a.fact}`,
        animalSoundId: a.soundId,
      }));
    case 'science':
      return SCIENCE_TOPICS.flatMap((topic) =>
        topic.cards.map((c, idx) => ({
          id: `fc-sc-${topic.id}-${idx}`,
          frontPrimary: c.title,
          frontVisual: c.emoji,
          frontSub: topic.title,
          backTitle: c.title,
          backDetail: c.detail,
          backExtra: topic.summary,
          audioText: `${c.title}. ${c.detail}`,
        }))
      );
  }
}

// 2. Adaptive Choice / Listen / OddOneOut / Pattern / TrueFalse Generator
export function generateQuestions(
  worldId: LearningWorldId,
  gameType: GameType,
  count = 5
): AdaptiveQuestion[] {
  if (gameType === 'oddOneOut') return generateOddOneOut(worldId, count);
  if (gameType === 'pattern') return generatePatterns(worldId, count);
  if (gameType === 'trueFalse') return generateTrueFalse(worldId, count);
  if (gameType === 'listen') return generateListenQuestions(worldId, count);

  switch (worldId) {
    case 'letters': {
      const pool = shuffle(ARABIC_LETTERS).slice(0, count);
      return pool.map((target, idx) => {
        // Sometimes use similar-shape letters for reading/writing discrimination!
        const similar = target.similarGroup.filter((g) => g !== target.letter);
        const otherLetters = shuffle(
          ARABIC_LETTERS.filter((l) => l.letter !== target.letter && !similar.includes(l.letter))
        ).map((l) => l.letter);
        const distractors =
          idx % 2 === 0 && similar.length > 0
            ? [...similar, ...otherLetters].slice(0, 3)
            : otherLetters.slice(0, 3);
        const opts = shuffle([target.letter, ...distractors]).map((ch) => ({
          id: ch,
          label: ch,
          isCorrect: ch === target.letter,
        }));
        return {
          id: `q-let-${idx}-${target.letter}`,
          worldId: 'letters',
          skillKey: 'letters_recognition',
          skillLabel: 'تمييز الحروف',
          level: target.level,
          prompt: `أي حرف تبدأ به كلمة «${target.word}»؟`,
          audioText: `أي حرف تبدأ به كلمة ${target.word}؟`,
          displaySymbol: target.wordEmoji,
          displaySubtext: target.word,
          options: opts,
          hint: {
            simplerText: `انطق الكلمة ببطء: ${target.word}. ما هو الصوت الأول؟`,
            visualClue: `انظر إلى بداية الكلمة: أول حرف فيها هو «${target.letter}» — ابحث عن شكله في الخيارات.`,
            visualClueSymbol: target.wordEmoji,
            workedExample: `كلمة «${target.word}» تبدأ بصوت حرف ${target.name} (${target.letter}).`,
          },
        };
      });
    }
    case 'numbers': {
      const questions: AdaptiveQuestion[] = [];
      for (let i = 0; i < count; i++) {
        if (i % 2 === 0) {
          // Counting with visual emojis
          const target = Math.floor(Math.random() * 8) + 2; // 2..9
          const emoji = ['🍎', '⭐', '🎈', '🐟', '🌼', '🍓'][i % 6];
          const distractors = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => n !== target)).slice(0, 3);
          questions.push({
            id: `q-num-cnt-${i}-${target}`,
            worldId: 'numbers',
            skillKey: 'numbers_counting',
            skillLabel: 'العد والكميات',
            level: 'beginner',
            prompt: 'كم عدد الأشياء التي تراها؟',
            audioText: 'عد الأشياء التي تراها على الشاشة ثم اختر الرقم الصحيح.',
            displaySymbol: emoji.repeat(target),
            displaySubtext: 'المس كل عنصر لتعدّه بهدوء',
            options: shuffle([target, ...distractors]).map((n) => ({
              id: String(n),
              label: String(n),
              sublabel: numberToArabicWord(n),
              isCorrect: n === target,
            })),
            hint: {
              simplerText: 'هيا نعدّها واحداً تلو الآخر ببطء.',
              visualClue: 'استخدم النقاط المساعدة بالأسفل لتتأكد من العدد.',
              visualDots: target,
              workedExample: `عندما نعد واحداً واحداً نصل إلى العدد ${target} (${numberToArabicWord(target)}).`,
            },
          });
        } else {
          // Gentle addition
          const a = Math.floor(Math.random() * 5) + 1;
          const b = Math.floor(Math.random() * 4) + 1;
          const sum = a + b;
          const distractors = shuffle([sum - 1, sum + 1, sum + 2, Math.max(1, sum - 2)].filter((n) => n !== sum && n > 0)).slice(0, 3);
          questions.push({
            id: `q-num-add-${i}-${a}-${b}`,
            worldId: 'numbers',
            skillKey: 'numbers_addition',
            skillLabel: 'الجمع البسيط',
            level: 'intermediate',
            prompt: `كم يساوي ${a} + ${b} ؟`,
            audioText: `كم يساوي ${numberToArabicWord(a)} زائد ${numberToArabicWord(b)}؟`,
            displaySymbol: `${'🍎'.repeat(a)}  +  ${'🍏'.repeat(b)}`,
            displaySubtext: `${a} + ${b} = ؟`,
            options: shuffle([sum, ...distractors]).map((n) => ({
              id: String(n),
              label: String(n),
              sublabel: numberToArabicWord(n),
              isCorrect: n === sum,
            })),
            hint: {
              simplerText: `ابدأ بالرقم ${a}، ثم أضف ${b} خطوات أخرى.`,
              visualClue: 'عدّ كل التفاحات الحمراء والخضراء معاً.',
              visualDots: sum,
              workedExample: `${a} ومعها ${b} تعطينا ${sum} (${numberToArabicWord(sum)}).`,
            },
          });
        }
      }
      return questions;
    }
    case 'colors': {
      const pool = shuffle(COLORS_DATA.slice(0, 10)).slice(0, count);
      return pool.map((target, idx) => {
        const distractors = shuffle(COLORS_DATA.filter((c) => c.id !== target.id && c.id !== 'white')).slice(0, 3);
        return {
          id: `q-col-${idx}-${target.id}`,
          worldId: 'colors',
          skillKey: 'colors_recognition',
          skillLabel: 'معرفة الألوان',
          level: 'beginner',
          prompt: `أي لون هو اللون «${target.name}»؟`,
          audioText: `اختر اللون ${target.name}`,
          displaySymbol: target.emoji,
          displaySubtext: target.example,
          options: shuffle([target, ...distractors]).map((c) => ({
            id: c.id,
            label: c.name,
            colorHex: c.hex,
            isCorrect: c.id === target.id,
          })),
          hint: {
            simplerText: `ابحث عن اللون الذي يشبه ${target.example}.`,
            visualClue: target.mixFormula ? `معلومة جميلة: ${target.mixFormula}` : `انظر إلى الصورة المساعدة: ${target.emoji}`,
            visualClueSymbol: target.emoji,
            workedExample: `اللون ${target.name} هو لون ${target.example}.`,
          },
        };
      });
    }
    case 'shapes': {
      const pool = shuffle(SHAPES_DATA.slice(0, 8)).slice(0, count);
      return pool.map((target, idx) => {
        const distractors = shuffle(SHAPES_DATA.filter((s) => s.id !== target.id)).slice(0, 3);
        return {
          id: `q-shp-${idx}-${target.id}`,
          worldId: 'shapes',
          skillKey: 'shapes_recognition',
          skillLabel: 'الأشكال الهندسية',
          level: target.level,
          prompt: `ما اسم هذا الشكل الهندسي؟`,
          audioText: 'انظر إلى الشكل، ما اسمه؟',
          displayShapeId: target.id,
          displayColorHex: target.colorHex,
          options: shuffle([target, ...distractors]).map((s) => ({
            id: s.id,
            label: s.name,
            isCorrect: s.id === target.id,
          })),
          hint: {
            simplerText: target.sides === 0 ? 'هذا الشكل منحني وليس له أضلاع مستقيمة.' : `حاول عدّ أضلاع هذا الشكل: له ${target.sides} أضلاع.`,
            visualClue: `يشبه ${target.example}`,
            visualClueSymbol: target.emoji,
            workedExample: `هذا الشكل هو «${target.name}». ${target.fact}`,
          },
        };
      });
    }
    case 'animals': {
      const pool = shuffle(ANIMALS_DATA).slice(0, count);
      return pool.map((target, idx) => {
        const distractors = shuffle(ANIMALS_DATA.filter((a) => a.id !== target.id)).slice(0, 3);
        return {
          id: `q-ani-${idx}-${target.id}`,
          worldId: 'animals',
          skillKey: 'animals_habitat',
          skillLabel: 'الحيوانات وبيئاتها',
          level: target.level,
          prompt: `ما اسم هذا الحيوان؟`,
          audioText: `ما اسم هذا الحيوان؟ إنه حيوان ${target.habitatLabel}.`,
          displaySymbol: target.emoji,
          displaySubtext: `البيئة: ${target.habitatLabel}`,
          animalSoundId: target.soundId,
          options: shuffle([target, ...distractors]).map((a) => ({
            id: a.id,
            label: a.name,
            isCorrect: a.id === target.id,
          })),
          hint: {
            simplerText: `اضغط على زر الصوت لتسمع صوت هذا الحيوان (${target.soundLabel}).`,
            visualClue: target.fact,
            visualClueSymbol: target.emoji,
            workedExample: `هذا هو «${target.name}»، وصوته يُسمى ${target.soundLabel}.`,
          },
        };
      });
    }
    case 'science': {
      const sciBank: AdaptiveQuestion[] = [
        {
          id: 'q-sci-1',
          worldId: 'science',
          skillKey: 'science_senses',
          skillLabel: 'الحواس الخمس',
          level: 'beginner',
          prompt: 'بأي عضو نرى الألوان والأشكال؟',
          audioText: 'بأي عضو نرى الألوان والأشكال؟',
          displaySymbol: '🌈',
          options: [
            { id: 'eye', label: 'العين', visual: '👁️', isCorrect: true },
            { id: 'ear', label: 'الأذن', visual: '👂', isCorrect: false },
            { id: 'nose', label: 'الأنف', visual: '👃', isCorrect: false },
            { id: 'hand', label: 'اليد', visual: '✋', isCorrect: false },
          ],
          hint: {
            simplerText: 'فكر: عندما تنظر إلى قوس المطر، ماذا تستخدم؟',
            visualClue: 'نستخدم حاسة البصر لرؤية الأشياء.',
            visualClueSymbol: '👁️',
            workedExample: 'العين هي عضو حاسة البصر التي نرى بها كل شيء جميل.',
          },
        },
        {
          id: 'q-sci-2',
          worldId: 'science',
          skillKey: 'science_space',
          skillLabel: 'الفضاء والكواكب',
          level: 'intermediate',
          prompt: 'ما هو الكوكب الذي نعيش عليه؟',
          audioText: 'ما هو الكوكب الذي نعيش عليه؟',
          displaySymbol: '🌌',
          options: [
            { id: 'earth', label: 'الأرض', visual: '🌍', isCorrect: true },
            { id: 'mars', label: 'المريخ', visual: '🔴', isCorrect: false },
            { id: 'saturn', label: 'زحل', visual: '🪐', isCorrect: false },
            { id: 'sun', label: 'الشمس', visual: '☀️', isCorrect: false },
          ],
          hint: {
            simplerText: 'هو الكوكب الأزرق والأخضر المليء بالماء والأشجار.',
            visualClue: 'لونه أزرق من الماء وأخضر من الغابات.',
            visualClueSymbol: '🌍',
            workedExample: 'كوكب الأرض هو بيتنا الكبير في الفضاء.',
          },
        },
        {
          id: 'q-sci-3',
          worldId: 'science',
          skillKey: 'science_plants',
          skillLabel: 'نمو النباتات',
          level: 'beginner',
          prompt: 'ماذا تحتاج البذرة الصغيرة لكي تنمو وتكبر؟',
          audioText: 'ماذا تحتاج البذرة الصغيرة لكي تنمو وتكبر؟',
          displaySymbol: '🌱',
          options: [
            { id: 'water', label: 'الماء والشمس', visual: '💧☀️', isCorrect: true },
            { id: 'toys', label: 'الألعاب', visual: '🧸', isCorrect: false },
            { id: 'plastic', label: 'البلاستيك', visual: '🥤', isCorrect: false },
            { id: 'dark', label: 'الظلام فقط', visual: '🌑', isCorrect: false },
          ],
          hint: {
            simplerText: 'تخيّل أنك تزرع وردة في الحديقة، ماذا نسكب عليها؟',
            visualClue: 'النبات يشرب الماء ويحب ضوء الشمس الدافئ.',
            visualClueSymbol: '💧☀️',
            workedExample: 'تحتاج البذرة إلى الماء والتربة وضوء الشمس والهواء.',
          },
        },
        {
          id: 'q-sci-4',
          worldId: 'science',
          skillKey: 'science_body',
          skillLabel: 'جسم الإنسان',
          level: 'intermediate',
          prompt: 'أي عضو يضخ الدم في أجسامنا؟',
          audioText: 'أي عضو يضخ الدم في أجسامنا؟',
          displaySymbol: '🫀',
          options: [
            { id: 'heart', label: 'القلب', visual: '❤️', isCorrect: true },
            { id: 'stomach', label: 'المعدة', visual: '🍽️', isCorrect: false },
            { id: 'ear', label: 'الأذن', visual: '👂', isCorrect: false },
            { id: 'foot', label: 'القدم', visual: '🦶', isCorrect: false },
          ],
          hint: {
            simplerText: 'ضع يدك على صدرك، ستشعر بنبضاته اللطيفة!',
            visualClue: 'موجود في الصدر وينبض باستمرار.',
            visualClueSymbol: '❤️',
            workedExample: 'القلب هو الذي يضخ الدم لكل أجزاء الجسم.',
          },
        },
        {
          id: 'q-sci-5',
          worldId: 'science',
          skillKey: 'science_water',
          skillLabel: 'دورة الماء',
          level: 'advanced',
          prompt: 'ماذا يحدث لماء البحر عندما تدفئه الشمس؟',
          audioText: 'ماذا يحدث لماء البحر عندما تدفئه الشمس؟',
          displaySymbol: '☀️🌊',
          options: [
            { id: 'evap', label: 'يتبخر ويصعد للسماء', visual: '💨', isCorrect: true },
            { id: 'freeze', label: 'يتحول لحجارة', visual: '🪨', isCorrect: false },
            { id: 'sleep', label: 'يختفي للأبد', visual: '✨', isCorrect: false },
            { id: 'sand', label: 'يتحول لرمل', visual: '🏜️', isCorrect: false },
          ],
          hint: {
            simplerText: 'مثل بخار الماء الذي يخرج من كوب الشاي الدافئ.',
            visualClue: 'يتحول الماء الدافئ لبخار خفيف يصعد نحو الغيوم.',
            visualClueSymbol: '💨',
            workedExample: 'تُسمى هذه المرحلة «التبخر»، ثم يبرد البخار ليكوّن الغيوم.',
          },
        },
        {
          id: 'q-sci-6',
          worldId: 'science',
          skillKey: 'science_weather',
          skillLabel: 'الفصول الأربعة',
          level: 'beginner',
          prompt: 'في أي فصل تتفتح الأزهار ويعتدل الجو؟',
          audioText: 'في أي فصل تتفتح الأزهار ويعتدل الجو؟',
          displaySymbol: '🌸',
          options: [
            { id: 'spring', label: 'الربيع', visual: '🌸', isCorrect: true },
            { id: 'winter', label: 'الشتاء', visual: '❄️', isCorrect: false },
            { id: 'summer', label: 'الصيف', visual: '🔥', isCorrect: false },
            { id: 'autumn', label: 'الخريف', visual: '🍂', isCorrect: false },
          ],
          hint: {
            simplerText: 'هو الفصل الذي يأتي بعد الشتاء وتخضر فيه الحقول.',
            visualClue: 'ترى فيه الفراشات والأزهار الملونة.',
            visualClueSymbol: '🦋',
            workedExample: 'في فصل الربيع تتفتح الأزهار ويكون الجو معتدلاً وجميلاً.',
          },
        },
      ];
      return shuffle(sciBank).slice(0, count);
    }
  }
}

function generateListenQuestions(worldId: LearningWorldId, count: number): AdaptiveQuestion[] {
  if (worldId === 'animals') {
    const pool = shuffle(ANIMALS_DATA).slice(0, count);
    return pool.map((target, idx) => {
      const distractors = shuffle(ANIMALS_DATA.filter((a) => a.id !== target.id)).slice(0, 3);
      return {
        id: `ql-ani-${idx}-${target.id}`,
        worldId: 'animals',
        skillKey: 'animals_listening',
        skillLabel: 'تمييز أصوات الحيوانات',
        level: 'beginner',
        prompt: 'استمع إلى الصوت جيداً، أي حيوان يصدر هذا الصوت؟',
        audioText: `استمع إلى صوت ${target.name}، ثم اختره من الأسفل`,
        displaySymbol: '🎧',
        displaySubtext: `اضغط على «سماع الصوت» لاستكشاف صوت الحيوان`,
        animalSoundId: target.soundId,
        options: shuffle([target, ...distractors]).map((a) => ({
          id: a.id,
          label: a.name,
          visual: a.emoji,
          isCorrect: a.id === target.id,
        })),
        hint: {
          simplerText: `هذا الصوت يُسمى «${target.soundLabel}». إنه حيوان ${target.habitatLabel}.`,
          visualClue: target.fact,
          visualClueSymbol: target.emoji,
          workedExample: `الحيوان الذي يصدر صوت ${target.soundLabel} هو «${target.name}».`,
        },
      };
    });
  }

  if (worldId === 'colors') {
    const pool = shuffle(COLORS_DATA.slice(0, 8)).slice(0, count);
    return pool.map((target, idx) => {
      const distractors = shuffle(COLORS_DATA.filter((c) => c.id !== target.id)).slice(0, 3);
      return {
        id: `ql-col-${idx}-${target.id}`,
        worldId: 'colors',
        skillKey: 'colors_listening',
        skillLabel: 'الاستماع للألوان',
        level: 'beginner',
        prompt: 'استمع جيداً واختر اللون المطلوب',
        audioText: `اختر اللون ${target.name}`,
        displaySymbol: '🔊',
        displaySubtext: 'اضغط للاستماع مرة أخرى بهدوء',
        options: shuffle([target, ...distractors]).map((c) => ({
          id: c.id,
          label: c.name,
          colorHex: c.hex,
          isCorrect: c.id === target.id,
        })),
        hint: {
          simplerText: `اللون المطلوب هو «${target.name}»، مثل ${target.example}.`,
          visualClue: `يشبه هذا الشيء: ${target.emoji}`,
          visualClueSymbol: target.emoji,
          workedExample: `هذا هو اللون ${target.name}!`,
        },
      };
    });
  }

  if (worldId === 'numbers') {
    const pool = shuffle(STARTER_NUMBERS.slice(1)).slice(0, count);
    return pool.map((target, idx) => {
      const distractors = shuffle(STARTER_NUMBERS.filter((n) => n.value !== target.value)).slice(0, 3);
      return {
        id: `ql-num-${idx}-${target.value}`,
        worldId: 'numbers',
        skillKey: 'numbers_listening',
        skillLabel: 'الاستماع للأرقام',
        level: 'beginner',
        prompt: 'استمع إلى الرقم ثم اختره',
        audioText: `اختر الرقم ${target.word}`,
        displaySymbol: '🔊',
        displaySubtext: 'يمكنك إعادة السماع ببطء في أي وقت',
        options: shuffle([target, ...distractors]).map((n) => ({
          id: String(n.value),
          label: String(n.value),
          sublabel: n.word,
          isCorrect: n.value === target.value,
        })),
        hint: {
          simplerText: `الرقم هو «${target.word}».`,
          visualClue: 'عدّ النقاط لتعرف الرقم بسهولة.',
          visualDots: target.value,
          workedExample: `الرقم ${target.value} يُقرأ «${target.word}».`,
        },
      };
    });
  }

  // Default: letters listen & choose
  const pool = shuffle(ARABIC_LETTERS).slice(0, count);
  return pool.map((target, idx) => {
    const distractors = shuffle(ARABIC_LETTERS.filter((l) => l.letter !== target.letter)).slice(0, 3);
    return {
      id: `ql-let-${idx}-${target.letter}`,
      worldId: 'letters',
      skillKey: 'letters_listening',
      skillLabel: 'تمييز أصوات الحروف',
      level: target.level,
      prompt: 'استمع إلى الحرف ثم اختره',
      audioText: `اختر حرف ${target.name}`,
      displaySymbol: '🎧',
      displaySubtext: `تلميح صوتي متاح عند الحاجة`,
      options: shuffle([target, ...distractors]).map((l) => ({
        id: l.letter,
        label: l.letter,
        isCorrect: l.letter === target.letter,
      })),
      hint: {
        simplerText: `الحرف الذي سمعناه هو حرف ${target.name}، مثل كلمة ${target.word}.`,
        visualClue: `انظر إلى الصورة التي تبدأ بهذا الحرف.`,
        visualClueSymbol: target.wordEmoji,
        workedExample: `هذا هو حرف ${target.name} (${target.letter}).`,
      },
    };
  });
}

function generateOddOneOut(worldId: LearningWorldId, count: number): AdaptiveQuestion[] {
  const bank: AdaptiveQuestion[] = [
    {
      id: 'odd-shp-1',
      worldId: 'shapes',
      skillKey: 'shapes_odd',
      skillLabel: 'اكتشاف الشكل المختلف',
      level: 'beginner',
      prompt: 'أي شكل هو المختلف عن البقية؟',
      audioText: 'انظر جيداً، أي شكل هو المختلف عن البقية؟',
      options: [
        { id: 'c1', label: 'دائرة', shapeId: 'circle', colorHex: '#5E9C67', isCorrect: false },
        { id: 'c2', label: 'دائرة', shapeId: 'circle', colorHex: '#5E9C67', isCorrect: false },
        { id: 't1', label: 'مثلث', shapeId: 'triangle', colorHex: '#E68A3E', isCorrect: true },
        { id: 'c3', label: 'دائرة', shapeId: 'circle', colorHex: '#5E9C67', isCorrect: false },
      ],
      hint: {
        simplerText: 'ثلاثة أشكال متطابقة وواحد فقط مختلف!',
        visualClue: 'ابحث عن الشكل الذي له زوايا حادة وثلاثة أضلاع.',
        visualClueSymbol: '🔺',
        workedExample: 'المثلث هو المختلف لأن البقية جميعها دوائر.',
      },
    },
    {
      id: 'odd-let-1',
      worldId: 'letters',
      skillKey: 'letters_similar',
      skillLabel: 'الحروف المتشابهة',
      level: 'intermediate',
      prompt: 'أي حرف هو المختلف بين الحروف المتشابهة؟',
      audioText: 'ركّز على النقاط! أي حرف هو المختلف؟',
      options: [
        { id: 'b1', label: 'ب', isCorrect: false },
        { id: 'b2', label: 'ب', isCorrect: false },
        { id: 't1', label: 'ت', isCorrect: true },
        { id: 'b3', label: 'ب', isCorrect: false },
      ],
      hint: {
        simplerText: 'انظر إلى مكان النقاط! أين توجد النقطة؟',
        visualClue: 'ثلاثة حروف بنقطة واحدة في الأسفل، وواحد بنقطتين في الأعلى.',
        workedExample: 'حرف التاء (ت) له نقطتان فوقه، بينما الباء (ب) لها نقطة واحدة تحته.',
      },
    },
    {
      id: 'odd-ani-1',
      worldId: 'animals',
      skillKey: 'animals_odd',
      skillLabel: 'تصنيف الحيوانات',
      level: 'intermediate',
      prompt: 'أي حيوان لا يعيش في البحر؟',
      audioText: 'أي حيوان من هؤلاء لا يعيش في البحر؟',
      options: [
        { id: 'whale', label: 'حوت', visual: '🐋', isCorrect: false },
        { id: 'dolphin', label: 'دولفين', visual: '🐬', isCorrect: false },
        { id: 'cat', label: 'قطة', visual: '🐱', isCorrect: true },
        { id: 'fish', label: 'سمكة', visual: '🐟', isCorrect: false },
      ],
      hint: {
        simplerText: 'ثلاثة حيوانات تسبح في الماء، وواحد يمشي على الأرض.',
        visualClue: 'هذا الحيوان أليف ويعيش معنا في البيت!',
        visualClueSymbol: '🐱',
        workedExample: 'القطة هي المختلفة لأنها تعيش على اليابسة وليست بحرية.',
      },
    },
    {
      id: 'odd-col-1',
      worldId: 'colors',
      skillKey: 'colors_odd',
      skillLabel: 'تمييز الألوان',
      level: 'beginner',
      prompt: 'أي لون هو المختلف في هذه المجموعة؟',
      audioText: 'انظر إلى المربعات الملونة واختر اللون المختلف.',
      options: [
        { id: 'r1', label: 'أحمر', colorHex: '#D9534F', isCorrect: false },
        { id: 'r2', label: 'أحمر', colorHex: '#D9534F', isCorrect: false },
        { id: 'b1', label: 'أزرق', colorHex: '#3B7EB5', isCorrect: true },
        { id: 'r3', label: 'أحمر', colorHex: '#D9534F', isCorrect: false },
      ],
      hint: {
        simplerText: 'ثلاثة مربعات باللون الأحمر، وواحد بلون السماء.',
        visualClue: 'ابحث عن المربع ذي اللون الأزرق.',
        workedExample: 'اللون الأزرق هو المختلف في هذه المجموعة.',
      },
    },
    {
      id: 'odd-let-2',
      worldId: 'letters',
      skillKey: 'letters_similar',
      skillLabel: 'الحروف المتشابهة',
      level: 'intermediate',
      prompt: 'راقب النقاط جيداً! أي حرف مختلف؟',
      audioText: 'راقب النقاط جيداً! أي حرف مختلف؟',
      options: [
        { id: 's1', label: 'س', isCorrect: false },
        { id: 'sh1', label: 'ش', isCorrect: true },
        { id: 's2', label: 'س', isCorrect: false },
        { id: 's3', label: 'س', isCorrect: false },
      ],
      hint: {
        simplerText: 'حرف السين بلا نقاط، وحرف الشين فوقه ثلاث نقاط.',
        visualClue: 'ابحث عن الحرف الذي فوقه 3 نقاط.',
        workedExample: 'حرف الشين (ش) هو المختلف لأن فوقه ثلاث نقاط.',
      },
    },
  ];
  const prioritized = [
    ...bank.filter((q) => q.worldId === worldId),
    ...bank.filter((q) => q.worldId !== worldId),
  ];
  return prioritized.slice(0, Math.min(count, prioritized.length));
}

function generatePatterns(worldId: LearningWorldId, count: number): AdaptiveQuestion[] {
  const bank: AdaptiveQuestion[] = [
    {
      id: 'pat-1',
      worldId: 'shapes',
      skillKey: 'patterns_logic',
      skillLabel: 'إكمال الأنماط',
      level: 'beginner',
      prompt: 'أكمل النمط التالي: ماذا يأتي بعد ذلك؟',
      audioText: 'أحمر، أزرق، أحمر، أزرق. ماذا يأتي بعد ذلك؟',
      displaySymbol: '🔴  🔵  🔴  🔵  ❓',
      options: [
        { id: 'r', label: 'أحمر', colorHex: '#D9534F', isCorrect: true },
        { id: 'b', label: 'أزرق', colorHex: '#3B7EB5', isCorrect: false },
        { id: 'y', label: 'أصفر', colorHex: '#F0C040', isCorrect: false },
        { id: 'g', label: 'أخضر', colorHex: '#5E9C67', isCorrect: false },
      ],
      hint: {
        simplerText: 'النموذج يتكرر هكذا: أحمر ثم أزرق، ثم أحمر ثم أزرق.',
        visualClue: 'آخر دائرة كانت زرقاء، إذن الدائرة التالية حمراء!',
        visualClueSymbol: '🔴',
        workedExample: 'النمط يتبادل بين الأحمر والأزرق، فيأتي الأحمر بعد الأزرق.',
      },
    },
    {
      id: 'pat-2',
      worldId: 'numbers',
      skillKey: 'patterns_numbers',
      skillLabel: 'أنماط الأرقام',
      level: 'intermediate',
      prompt: 'ما الرقم الناقص في السلسلة؟',
      audioText: 'اثنان، أربعة، ستة، ما الرقم التالي؟',
      displaySymbol: '2  ←  4  ←  6  ←  ❓',
      displaySubtext: 'نضيف 2 في كل خطوة',
      options: [
        { id: '8', label: '8', sublabel: 'ثمانية', isCorrect: true },
        { id: '7', label: '7', sublabel: 'سبعة', isCorrect: false },
        { id: '9', label: '9', sublabel: 'تسعة', isCorrect: false },
        { id: '5', label: '5', sublabel: 'خمسة', isCorrect: false },
      ],
      hint: {
        simplerText: 'ابدأ من الرقم 6 وأضف إليه 2.',
        visualClue: '6 + 2 = 8',
        visualDots: 8,
        workedExample: 'نقفز بمقدار 2 في كل مرة: 2، 4، 6، ثم 8.',
      },
    },
    {
      id: 'pat-3',
      worldId: 'colors',
      skillKey: 'patterns_visual',
      skillLabel: 'الأنماط البصرية',
      level: 'beginner',
      prompt: 'ما الرمز التالي لإكمال النمط؟',
      audioText: 'شمس، قمر، شمس، قمر. ماذا يأتي بعد ذلك؟',
      displaySymbol: '☀️  🌙  ☀️  🌙  ❓',
      options: [
        { id: 'sun', label: 'شمس', visual: '☀️', isCorrect: true },
        { id: 'moon', label: 'قمر', visual: '🌙', isCorrect: false },
        { id: 'star', label: 'نجمة', visual: '⭐', isCorrect: false },
        { id: 'cloud', label: 'غيمة', visual: '☁️', isCorrect: false },
      ],
      hint: {
        simplerText: 'بعد القمر نعود للبداية: شمس!',
        visualClue: 'اقرأها بصوت عالٍ: شمس، قمر، شمس، قمر...',
        visualClueSymbol: '☀️',
        workedExample: 'يتكرر النمط بالتناوب، لذا تأتي الشمس بعد القمر.',
      },
    },
    {
      id: 'pat-4',
      worldId: 'shapes',
      skillKey: 'patterns_logic',
      skillLabel: 'إكمال الأنماط',
      level: 'intermediate',
      prompt: 'أي فاكهة تكمل النمط؟',
      audioText: 'تفاحة، تفاحة، موزة، تفاحة، تفاحة. ماذا يأتي الآن؟',
      displaySymbol: '🍎  🍎  🍌  🍎  🍎  ❓',
      options: [
        { id: 'banana', label: 'موزة', visual: '🍌', isCorrect: true },
        { id: 'apple', label: 'تفاحة', visual: '🍎', isCorrect: false },
        { id: 'orange', label: 'برتقالة', visual: '🍊', isCorrect: false },
        { id: 'grape', label: 'عنب', visual: '🍇', isCorrect: false },
      ],
      hint: {
        simplerText: 'لاحظ: لدينا تفاحتان ثم موزة واحدة.',
        visualClue: 'بعد التفاحتين تأتي الفاكهة الصفراء!',
        visualClueSymbol: '🍌',
        workedExample: 'النمط هو (تفاحة، تفاحة، موزة) لذا الجواب هو الموزة.',
      },
    },
  ];
  const ordered = [
    ...bank.filter((q) => q.worldId === worldId),
    ...bank.filter((q) => q.worldId !== worldId),
  ];
  return ordered.slice(0, Math.min(count, ordered.length));
}

function generateTrueFalse(worldId: LearningWorldId, count: number): AdaptiveQuestion[] {
  const bank: AdaptiveQuestion[] = [
    {
      id: 'tf-1',
      worldId: 'shapes',
      skillKey: 'shapes_properties',
      skillLabel: 'خصائص الأشكال',
      level: 'beginner',
      prompt: 'للمثلث ثلاثة أضلاع فقط.',
      audioText: 'صح أم خطأ: للمثلث ثلاثة أضلاع فقط.',
      displayShapeId: 'triangle',
      displayColorHex: '#E68A3E',
      isTrueFalse: true,
      options: [
        { id: 'true', label: 'صح ✓', isCorrect: true },
        { id: 'false', label: 'خطأ ✕', isCorrect: false },
      ],
      hint: {
        simplerText: 'عدّ خطوط المثلث: واحد، اثنان، ثلاثة!',
        visualClue: 'يمكنك عدّ الحواف المستقيمة حول الشكل.',
        workedExample: 'نعم، هذه عبارة صحيحة: المثلث له 3 أضلاع.',
      },
    },
    {
      id: 'tf-2',
      worldId: 'animals',
      skillKey: 'animals_habitat',
      skillLabel: 'بيئات الحيوانات',
      level: 'beginner',
      prompt: 'يعيش الأسد في البحر مع الأسماك.',
      audioText: 'صح أم خطأ: يعيش الأسد في البحر مع الأسماك.',
      displaySymbol: '🦁  🌊',
      isTrueFalse: true,
      options: [
        { id: 'true', label: 'صح ✓', isCorrect: false },
        { id: 'false', label: 'خطأ ✕', isCorrect: true },
      ],
      hint: {
        simplerText: 'تذكّر: أين يعيش ملك الغابة؟',
        visualClue: 'الأسد حيوان بري يعيش على اليابسة.',
        workedExample: 'هذه عبارة خاطئة؛ الأسد يعيش على اليابسة في السهول والغابات.',
      },
    },
    {
      id: 'tf-3',
      worldId: 'science',
      skillKey: 'science_space',
      skillLabel: 'الفضاء والكواكب',
      level: 'intermediate',
      prompt: 'الشمس نجم مضيء يمنح الأرض الضوء والدفء.',
      audioText: 'صح أم خطأ: الشمس نجم مضيء يمنح الأرض الضوء والدفء.',
      displaySymbol: '☀️  🌍',
      isTrueFalse: true,
      options: [
        { id: 'true', label: 'صح ✓', isCorrect: true },
        { id: 'false', label: 'خطأ ✕', isCorrect: false },
      ],
      hint: {
        simplerText: 'عندما تشرق الشمس صباحاً، هل يصبح الجو مضيئاً ودافئاً؟',
        visualClue: 'الشمس هي مصدر الضوء في النهار.',
        workedExample: 'صحيح! الشمس نجم مضيء وضروري للحياة على الأرض.',
      },
    },
    {
      id: 'tf-4',
      worldId: 'numbers',
      skillKey: 'numbers_compare',
      skillLabel: 'مقارنة الأرقام',
      level: 'beginner',
      prompt: 'الرقم 9 أكبر من الرقم 5.',
      audioText: 'صح أم خطأ: الرقم تسعة أكبر من الرقم خمسة.',
      displaySymbol: '9   و   5',
      isTrueFalse: true,
      options: [
        { id: 'true', label: 'صح ✓', isCorrect: true },
        { id: 'false', label: 'خطأ ✕', isCorrect: false },
      ],
      hint: {
        simplerText: 'تخيل معك 9 تفاحات وأخوك معه 5 تفاحات. من معه أكثر؟',
        visualClue: 'النقاط التسع أكثر عدداً من الخمس.',
        visualDots: 9,
        workedExample: 'صحيح! الرقم 9 أكبر من الرقم 5.',
      },
    },
    {
      id: 'tf-5',
      worldId: 'science',
      skillKey: 'science_senses',
      skillLabel: 'الحواس الخمس',
      level: 'beginner',
      prompt: 'نسمع أصوات العصافير باستخدام الأنف.',
      audioText: 'صح أم خطأ: نسمع أصوات العصافير باستخدام الأنف.',
      displaySymbol: '🐦  👃',
      isTrueFalse: true,
      options: [
        { id: 'true', label: 'صح ✓', isCorrect: false },
        { id: 'false', label: 'خطأ ✕', isCorrect: true },
      ],
      hint: {
        simplerText: 'بماذا نسمع الصوت؟ هل هو الأنف أم الأذن؟',
        visualClue: 'نحن نسمع بالأذن ونشم بالأنف!',
        workedExample: 'خطأ! نسمع أصوات العصافير بأذنينا.',
      },
    },
  ];
  const ordered = [
    ...bank.filter((q) => q.worldId === worldId),
    ...bank.filter((q) => q.worldId !== worldId),
  ];
  return ordered.slice(0, Math.min(count, ordered.length));
}

// 3. Match / Drag-and-Drop Pairs Generator
export function generateMatchPairs(worldId: LearningWorldId): MatchPair[] {
  switch (worldId) {
    case 'letters':
      return shuffle(ARABIC_LETTERS)
        .slice(0, 4)
        .map((l) => ({
          id: `mp-l-${l.letter}`,
          leftLabel: l.letter,
          rightLabel: l.word,
          rightVisual: l.wordEmoji,
          audioText: `حرف ${l.name} مع كلمة ${l.word}`,
        }));
    case 'numbers':
      return shuffle(STARTER_NUMBERS.slice(1, 7))
        .slice(0, 4)
        .map((n) => ({
          id: `mp-n-${n.value}`,
          leftLabel: String(n.value),
          rightLabel: n.word,
          rightVisual: n.emoji.repeat(n.value),
          audioText: `${n.word}`,
        }));
    case 'colors':
      return shuffle(COLORS_DATA.slice(0, 8))
        .slice(0, 4)
        .map((c) => ({
          id: `mp-c-${c.id}`,
          leftLabel: c.name,
          leftColorHex: c.hex,
          rightLabel: c.example.replace('مثل ', ''),
          rightVisual: c.emoji,
          audioText: `${c.name}`,
        }));
    case 'shapes':
      return shuffle(SHAPES_DATA.slice(0, 6))
        .slice(0, 4)
        .map((s) => ({
          id: `mp-s-${s.id}`,
          leftLabel: '',
          leftShapeId: s.id,
          leftColorHex: s.colorHex,
          rightLabel: s.name,
          rightSublabel: `${s.sides} أضلاع`,
          audioText: `شكل ${s.name}`,
        }));
    case 'animals':
      return shuffle(ANIMALS_DATA)
        .slice(0, 4)
        .map((a) => ({
          id: `mp-a-${a.id}`,
          leftLabel: '',
          leftVisual: a.emoji,
          rightLabel: a.name,
          rightSublabel: a.habitatLabel,
          audioText: `${a.name}`,
        }));
    case 'science':
      return [
        { id: 'mp-sc-1', leftLabel: 'العين', leftVisual: '👁️', rightLabel: 'البصر', rightSublabel: 'رؤية الألوان', audioText: 'العين لحاسة البصر' },
        { id: 'mp-sc-2', leftLabel: 'الأذن', leftVisual: '👂', rightLabel: 'السمع', rightSublabel: 'سماع الأصوات', audioText: 'الأذن لحاسة السمع' },
        { id: 'mp-sc-3', leftLabel: 'الأنف', leftVisual: '👃', rightLabel: 'الشم', rightSublabel: 'شم الأزهار', audioText: 'الأنف لحاسة الشم' },
        { id: 'mp-sc-4', leftLabel: 'اللسان', leftVisual: '👅', rightLabel: 'التذوق', rightSublabel: 'تذوق الطعام', audioText: 'اللسان لحاسة التذوق' },
      ];
  }
}

// 4. Order Items Generator
export function generateOrderRound(worldId: LearningWorldId): { title: string; instruction: string; items: OrderItem[] } {
  if (worldId === 'science') {
    return {
      title: 'رتّب مراحل نمو النبات',
      instruction: 'المس المراحل بالترتيب الصحيح من البداية حتى تظهر الزهرة!',
      items: shuffle([
        { id: 'ord-p1', label: 'بذرة في التربة', visual: '🌰', orderIndex: 0, audioText: 'أولاً: نضع البذرة في التربة' },
        { id: 'ord-p2', label: 'برعم صغير', visual: '🌱', orderIndex: 1, audioText: 'ثانياً: ينمو برعم صغير' },
        { id: 'ord-p3', label: 'أوراق خضراء', visual: '🌿', orderIndex: 2, audioText: 'ثالثاً: تنمو الأوراق الخضراء' },
        { id: 'ord-p4', label: 'زهرة متفتحة', visual: '🌻', orderIndex: 3, audioText: 'رابعاً: تتفتح الزهرة الجميلة' },
      ]),
    };
  }
  if (worldId === 'letters') {
    const startIdx = Math.floor(Math.random() * 10);
    const slice = ARABIC_LETTERS.slice(startIdx, startIdx + 4);
    return {
      title: 'رتّب الحروف الهجائية',
      instruction: 'المس الحروف بالترتيب الصحيح من الأول إلى الأخير.',
      items: shuffle(
        slice.map((l, idx) => ({
          id: `ord-l-${l.letter}`,
          label: l.letter,
          visual: l.wordEmoji,
          orderIndex: idx,
          audioText: `حرف ${l.name}`,
        }))
      ),
    };
  }
  // Numbers ascending
  const nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 4).sort((a, b) => a - b);
  return {
    title: 'رتّب الأرقام من الأصغر إلى الأكبر',
    instruction: 'المس الأرقام بالترتيب من الأصغر حتى الأكبر.',
    items: shuffle(
      nums.map((n, idx) => ({
        id: `ord-n-${n}`,
        label: String(n),
        orderIndex: idx,
        audioText: numberToArabicWord(n),
      }))
    ),
  };
}

// 5. Memory Game Pairs Generator
export function generateMemoryCards(worldId: LearningWorldId): MemoryCardItem[] {
  let base: MemoryCardItem[] = [];
  if (worldId === 'animals') {
    base = shuffle(ANIMALS_DATA)
      .slice(0, 4)
      .map((a) => ({ pairId: a.id, label: a.name, visual: a.emoji, audioText: a.name }));
  } else if (worldId === 'colors') {
    base = shuffle(COLORS_DATA.slice(0, 6))
      .slice(0, 4)
      .map((c) => ({ pairId: c.id, label: c.name, visual: c.emoji, colorHex: c.hex, audioText: c.name }));
  } else if (worldId === 'letters') {
    base = shuffle(ARABIC_LETTERS.slice(0, 12))
      .slice(0, 4)
      .map((l) => ({ pairId: l.letter, label: l.letter, visual: l.wordEmoji, audioText: `${l.name} ${l.word}` }));
  } else {
    base = shuffle(SHAPES_DATA.slice(0, 6))
      .slice(0, 4)
      .map((s) => ({ pairId: s.id, label: s.name, visual: s.emoji, colorHex: s.colorHex, audioText: s.name }));
  }
  return shuffle([...base, ...base]);
}

export { SIMILAR_LETTER_SETS };
