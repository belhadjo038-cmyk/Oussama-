export type LanguageCode = 'en' | 'ar' | 'fr';
export type AccentCode = 'US' | 'UK';
export type TeacherId = 'emma' | 'james';
export type CefrLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type RouteId = 'dashboard' | 'shadowing' | 'vocabulary' | 'stories' | 'admin';
export type AdminTabId = 'placement' | 'admin' | 'plans';
export type PlanId = 'free' | 'premium' | 'family';

export const ASSETS = {
  teacherEmma: '/src/assets/images/teacher_emma_1798648065138.jpg',
  teacherJames: '/src/assets/images/teacher_james_1798648065100.jpg',
  vocabApple: '/src/assets/images/vocab_apple_1798648064828.jpg',
  vocabCoffee: '/src/assets/images/vocab_coffee_1798648065362.jpg',
  vocabTrain: '/src/assets/images/vocab_train_1798648066156.jpg',
  storySupermarket: '/src/assets/images/story_supermarket_1798648066944.jpg',
} as const;

export interface TeacherProfile {
  id: TeacherId;
  name: string;
  avatar: string;
  subtitle: string;
  accentNote: string;
  greeting: string;
  voicePitch: number;
  defaultAccent: AccentCode;
}

export const TEACHERS: Record<TeacherId, TeacherProfile> = {
  emma: {
    id: 'emma',
    name: 'Emma',
    avatar: ASSETS.teacherEmma,
    subtitle: 'Friendly, encouraging · Clear pronunciation',
    accentNote: 'Emma (US/UK)',
    greeting: 'Hi! I am Emma. Ready to listen, repeat, and speak naturally today?',
    voicePitch: 1.08,
    defaultAccent: 'US',
  },
  james: {
    id: 'james',
    name: 'James',
    avatar: ASSETS.teacherJames,
    subtitle: 'Calm, professional · Structured pacing',
    accentNote: 'James (UK/US)',
    greeting: 'Hello! I am James. Let us practice clear English pronunciation together.',
    voicePitch: 0.92,
    defaultAccent: 'UK',
  },
};

export interface CefrStageInfo {
  level: CefrLevel;
  title: string;
  description: string;
}

export const CEFR_STAGES: CefrStageInfo[] = [
  {
    level: 'A0',
    title: 'Absolute Beginner',
    description: 'A0 Absolute Beginner: Alphabet, letter sounds, numbers, colors & first greetings.',
  },
  {
    level: 'A1',
    title: 'Beginner',
    description: 'A1 Beginner: Introductions, family, food, daily routines & essential conversations.',
  },
  {
    level: 'A2',
    title: 'Elementary',
    description: 'A2 Elementary: Shopping, travel, directions & everyday communication (Complete A1 to unlock).',
  },
  {
    level: 'B1',
    title: 'Intermediate',
    description: 'B1 Intermediate: Extended conversations, narratives & personal opinions.',
  },
  {
    level: 'B2',
    title: 'Upper Intermediate',
    description: 'B2 Upper Intermediate: Debates, abstract ideas, phrasal verbs & media.',
  },
  {
    level: 'C1',
    title: 'Advanced',
    description: 'C1 Advanced: Academic & professional English, idioms & subtle meanings.',
  },
  {
    level: 'C2',
    title: 'Mastery',
    description: 'C2 Mastery: Near-native comprehension, multiple accents & spontaneous precision.',
  },
];

export const CEFR_ORDER: CefrLevel[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export interface ShadowingSentence {
  id: string;
  en: string;
  ipa: string;
  ar: string;
  img?: string;
  fallbackLabel: string;
}

export interface ShadowingUnit {
  id: string;
  level: CefrLevel;
  title: string;
  shortTitle: string;
  status: 'Completed' | 'In progress' | 'Ready';
  summary: string;
  sentences: ShadowingSentence[];
}

export const SHADOWING_UNITS: ShadowingUnit[] = [
  {
    id: 'a0-1',
    level: 'A0',
    title: 'Unit 1: Alphabet & First Greetings',
    shortTitle: 'First Greetings',
    status: 'Completed',
    summary: 'Completed · 3 core greeting sentences',
    sentences: [
      {
        id: 's-g1',
        en: 'Good morning! Nice to meet you.',
        ipa: '/ɡʊd ˈmɔː.nɪŋ naɪs tə miːt juː/',
        ar: 'صباح الخير! سعيد بلقائك.',
        img: ASSETS.teacherEmma,
        fallbackLabel: 'Morning Greeting',
      },
      {
        id: 's-g2',
        en: 'Hello, my name is James.',
        ipa: '/həˈləʊ maɪ neɪm ɪz dʒeɪmz/',
        ar: 'مرحباً، اسمي جيمس.',
        img: ASSETS.teacherJames,
        fallbackLabel: 'Introduction',
      },
      {
        id: 's-g3',
        en: 'Thank you very much, goodbye!',
        ipa: '/θæŋk juː ˈvɛr.i mʌtʃ ɡʊdˈbaɪ/',
        ar: 'شكراً جزيلاً، إلى اللقاء!',
        img: ASSETS.storySupermarket,
        fallbackLabel: 'Polite Farewell',
      },
    ],
  },
  {
    id: 'a1-1',
    level: 'A1',
    title: 'Unit 3: Ordering Morning Coffee',
    shortTitle: 'Morning Coffee',
    status: 'In progress',
    summary: 'In progress · Stage 4 of 8',
    sentences: [
      {
        id: 's-c1',
        en: 'I would like a coffee, please.',
        ipa: '/aɪ wʊd laɪk ə ˈkɒfi, pliːz/',
        ar: 'أودّ الحصول على كوب قهوة، من فضلك.',
        img: ASSETS.vocabCoffee,
        fallbackLabel: 'Morning Coffee',
      },
      {
        id: 's-c2',
        en: 'I eat an apple every morning.',
        ipa: '/aɪ iːt æn ˈæp.əl ˈɛv.ri ˈmɔː.nɪŋ/',
        ar: 'أتناول تفاحة كل صباح.',
        img: ASSETS.vocabApple,
        fallbackLabel: 'Fresh Red Apple',
      },
      {
        id: 's-c3',
        en: 'The morning train arrives at eight.',
        ipa: '/ðə ˈmɔː.nɪŋ treɪn əˈraɪvz æt eɪt/',
        ar: 'يصل قطار الصباح في الساعة الثامنة.',
        img: ASSETS.vocabTrain,
        fallbackLabel: 'Morning Train',
      },
      {
        id: 's-c4',
        en: 'Excuse me, where is the station?',
        ipa: '/ɪkˈskjuːz miː, weər ɪz ðə ˈsteɪ.ʃən/',
        ar: 'عذراً، أين تقع المحطة؟',
        img: ASSETS.vocabTrain,
        fallbackLabel: 'Train Station',
      },
    ],
  },
  {
    id: 'a1-2',
    level: 'A1',
    title: 'Unit 4: Daily Routines & Time',
    shortTitle: 'Daily Routines',
    status: 'Ready',
    summary: 'Ready · 3 practical sentences',
    sentences: [
      {
        id: 's-r1',
        en: 'She goes to the market on Monday.',
        ipa: '/ʃiː ɡəʊz tə ðə ˈmɑː.kɪt ɒn ˈmʌn.deɪ/',
        ar: 'تذهب إلى السوق يوم الاثنين.',
        img: ASSETS.storySupermarket,
        fallbackLabel: 'Market Visit',
      },
      {
        id: 's-r2',
        en: 'We drink hot coffee before work.',
        ipa: '/wiː drɪŋk hɒt ˈkɒf.i bɪˈfɔː wɜːk/',
        ar: 'نشرب القهوة الساخنة قبل العمل.',
        img: ASSETS.vocabCoffee,
        fallbackLabel: 'Before Work',
      },
      {
        id: 's-r3',
        en: 'My train leaves in ten minutes.',
        ipa: '/maɪ treɪn liːvz ɪn tɛn ˈmɪn.ɪts/',
        ar: 'يغادر قطاري خلال عشر دقائق.',
        img: ASSETS.vocabTrain,
        fallbackLabel: 'Departure Time',
      },
    ],
  },
];

export interface ShadowingStageSpec {
  number: number;
  title: string;
  instruction: string;
  showSubtitles: boolean;
  defaultSpeed: number;
}

export const SHADOWING_STAGES: ShadowingStageSpec[] = [
  {
    number: 1,
    title: 'First Listening',
    instruction: 'Listen to the complete sentence without subtitles to train natural ear comprehension.',
    showSubtitles: false,
    defaultSpeed: 1.0,
  },
  {
    number: 2,
    title: 'Slow Listening',
    instruction: 'Played at 0.65x so every syllable, ending consonant, and word boundary is clear.',
    showSubtitles: true,
    defaultSpeed: 0.65,
  },
  {
    number: 3,
    title: 'Visual Understanding',
    instruction: 'Tap any word in the sentence to hear it isolated and connect sound with meaning.',
    showSubtitles: true,
    defaultSpeed: 0.85,
  },
  {
    number: 4,
    title: 'Guided Repetition',
    instruction: 'Listen to the teacher, then repeat aloud during the timed pause that follows.',
    showSubtitles: true,
    defaultSpeed: 0.85,
  },
  {
    number: 5,
    title: 'Real Shadowing',
    instruction: 'Speak simultaneously with the teacher, matching rhythm, stress, and intonation.',
    showSubtitles: true,
    defaultSpeed: 0.85,
  },
  {
    number: 6,
    title: 'Natural-Speed Listening',
    instruction: 'Hide subtitles and verify effortless comprehension at full conversational pace.',
    showSubtitles: false,
    defaultSpeed: 1.0,
  },
  {
    number: 7,
    title: 'Voice Recording',
    instruction: 'Record your voice locally and play it back right next to the teacher model.',
    showSubtitles: true,
    defaultSpeed: 1.0,
  },
  {
    number: 8,
    title: 'Pronunciation Check',
    instruction: 'Compare your recorded delivery carefully. Automated scoring requires an external ASR key.',
    showSubtitles: true,
    defaultSpeed: 1.0,
  },
];

export const PLAYBACK_SPEEDS = [0.5, 0.65, 0.75, 0.85, 1.0, 1.15, 1.25, 1.5] as const;

export interface VocabItem {
  id: string;
  word: string;
  cefr: CefrLevel;
  ipa: string;
  ar: string;
  sent: string;
  sentAr: string;
  img?: string;
  related: string[];
  partOfSpeech: string;
}

export const VOCAB_ITEMS: VocabItem[] = [
  {
    id: 'apple',
    word: 'Apple',
    cefr: 'A0',
    ipa: '/ˈæp.əl/',
    ar: 'تفاحة',
    sent: 'I eat an apple every morning.',
    sentAr: 'أتناول تفاحة كل صباح.',
    img: ASSETS.vocabApple,
    related: ['fruit', 'breakfast', 'fresh'],
    partOfSpeech: 'noun',
  },
  {
    id: 'coffee',
    word: 'Coffee',
    cefr: 'A1',
    ipa: '/ˈkɒf.i/',
    ar: 'قهوة',
    sent: 'I would like a hot coffee, please.',
    sentAr: 'أودّ قهوة ساخنة، من فضلك.',
    img: ASSETS.vocabCoffee,
    related: ['cup', 'morning', 'café'],
    partOfSpeech: 'noun',
  },
  {
    id: 'train',
    word: 'Train',
    cefr: 'A1',
    ipa: '/treɪn/',
    ar: 'قطار',
    sent: 'The morning train arrives at eight.',
    sentAr: 'يصل قطار الصباح في الساعة الثامنة.',
    img: ASSETS.vocabTrain,
    related: ['station', 'ticket', 'travel'],
    partOfSpeech: 'noun',
  },
  {
    id: 'market',
    word: 'Market',
    cefr: 'A1',
    ipa: '/ˈmɑː.kɪt/',
    ar: 'سوق',
    sent: 'Emma buys fresh fruit at the neighborhood market.',
    sentAr: 'تشتري إيما الفاكهة الطازجة من سوق الحي.',
    img: ASSETS.storySupermarket,
    related: ['shop', 'produce', 'basket'],
    partOfSpeech: 'noun',
  },
];

export interface QuizQuestion {
  id: string;
  promptWord: string;
  question: string;
  options: { label: string; ipa: string; isCorrect: boolean }[];
}

export const VOCAB_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-train',
    promptWord: 'Train',
    question: 'Which word did the teacher pronounce?',
    options: [
      { label: 'Apple', ipa: '/ˈæp.əl/', isCorrect: false },
      { label: 'Train', ipa: '/treɪn/', isCorrect: true },
      { label: 'Coffee', ipa: '/ˈkɒf.i/', isCorrect: false },
    ],
  },
  {
    id: 'q-coffee',
    promptWord: 'Coffee',
    question: 'Listen carefully and select the matching word.',
    options: [
      { label: 'Market', ipa: '/ˈmɑː.kɪt/', isCorrect: false },
      { label: 'Coffee', ipa: '/ˈkɒf.i/', isCorrect: true },
      { label: 'Apple', ipa: '/ˈæp.əl/', isCorrect: false },
    ],
  },
  {
    id: 'q-apple',
    promptWord: 'Apple',
    question: 'Which word matches the audio?',
    options: [
      { label: 'Apple', ipa: '/ˈæp.əl/', isCorrect: true },
      { label: 'Train', ipa: '/treɪn/', isCorrect: false },
      { label: 'Market', ipa: '/ˈmɑː.kɪt/', isCorrect: false },
    ],
  },
];

export interface StoryReply {
  id: string;
  text: string;
  feedback: string;
  followUp: string;
  xp: number;
}

export interface InteractiveStory {
  id: string;
  title: string;
  level: string;
  scene: string;
  img?: string;
  illustrationType?: 'london';
  text: string;
  ar: string;
  speaker: TeacherId;
  replies: StoryReply[];
}

export const STORIES: InteractiveStory[] = [
  {
    id: 'supermarket',
    title: 'At the Supermarket',
    level: 'A1 Story',
    scene: 'Scene 1',
    img: ASSETS.storySupermarket,
    text: 'Emma walks into the neighborhood market. "Good morning! Where can I find fresh red apples?" she asks the cashier.',
    ar: 'تدخل إيما إلى المتجر المحلي. "صباح الخير! أين يمكنني أن أجد تفاحاً أحمر طازجاً؟" تسأل أمين الصندوق.',
    speaker: 'emma',
    replies: [
      {
        id: 'sup-1',
        text: '"Thank you! How much are the apples?"',
        feedback: 'Great polite choice! +20 XP',
        followUp: '"They are three pounds a kilo. Would you like a paper bag?"',
        xp: 20,
      },
      {
        id: 'sup-2',
        text: '"I will take six apples, please."',
        feedback: 'Natural and friendly! +20 XP',
        followUp: '"Certainly! Here are six fresh red apples. Anything else today?"',
        xp: 20,
      },
    ],
  },
  {
    id: 'london',
    title: 'Travelling to London',
    level: 'A1 Story',
    scene: 'Scene 2',
    illustrationType: 'london',
    text: 'James steps off the train in London. "Excuse me, which bus goes to the city center?" he asks politely.',
    ar: 'ينزل جيمس من القطار في لندن. "عذراً، أي حافلة تذهب إلى وسط المدينة؟" يسأل بأدب.',
    speaker: 'james',
    replies: [
      {
        id: 'lon-1',
        text: '"Take bus number 15 from the stop across the street."',
        feedback: 'Clear, helpful direction! +20 XP',
        followUp: '"Thank you so much! How long does the journey take?"',
        xp: 20,
      },
      {
        id: 'lon-2',
        text: '"It is a ten-minute walk straight down this road."',
        feedback: 'Great everyday phrase! +20 XP',
        followUp: '"Wonderful, I enjoy walking in London. Have a lovely day!"',
        xp: 20,
      },
    ],
  },
];

export interface RoleplayScenario {
  id: string;
  title: string;
  teacher: TeacherId;
  level: CefrLevel;
  opening: string;
  suggestions: string[];
  responses: { match: string[]; reply: string }[];
  fallbackReply: string;
}

export const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'airport',
    title: 'James · Airport Scenario',
    teacher: 'james',
    level: 'A1',
    opening: 'Welcome to London Heathrow. May I see your passport, please?',
    suggestions: [
      'Yes, here is my passport.',
      'I am visiting for one week.',
      'Where can I find my baggage?',
    ],
    responses: [
      {
        match: ['passport', 'here', 'yes'],
        reply: 'Thank you. What is the purpose of your visit to London?',
      },
      {
        match: ['week', 'holiday', 'visit', 'travel', 'tourist', 'work'],
        reply: 'Wonderful. Please enjoy your stay in London. Baggage claim is straight ahead on your left.',
      },
      {
        match: ['bag', 'baggage', 'luggage', 'where', 'bus', 'train'],
        reply: 'Follow the signs to Hall B. The train to central London leaves every fifteen minutes.',
      },
    ],
    fallbackReply: 'Thank you for sharing that. Could you also tell me how many days you are staying in London?',
  },
  {
    id: 'cafe',
    title: 'Emma · Morning Café',
    teacher: 'emma',
    level: 'A1',
    opening: 'Good morning! Welcome to Green Leaf Café. What would you like to drink today?',
    suggestions: [
      'I would like a coffee, please.',
      'Do you have fresh apple juice?',
      'How much is a hot tea?',
    ],
    responses: [
      {
        match: ['coffee', 'latte', 'tea', 'please'],
        reply: 'Great choice! Would you like it hot or iced, and would you like anything to eat?',
      },
      {
        match: ['apple', 'juice', 'food', 'eat', 'breakfast'],
        reply: 'Yes, we have fresh apple juice and warm croissants every morning.',
      },
      {
        match: ['much', 'price', 'cost', 'pay'],
        reply: 'It is three pounds fifty. You can pay by card right here.',
      },
    ],
    fallbackReply: 'Sounds great! Let me prepare that for you right away. Would you like to sit near the window?',
  },
];

export interface PlacementQuestion {
  id: string;
  label: string;
  audioPrompt: string;
  prompt: string;
  options: { text: string; isCorrect: boolean; targetLevel: CefrLevel }[];
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'p1',
    label: 'Listening & Grammar',
    audioPrompt: 'Excuse me, how much does this train ticket cost?',
    prompt: '"Excuse me, how much _____ this train ticket cost?"',
    options: [
      { text: 'do', isCorrect: false, targetLevel: 'A1' },
      { text: 'does', isCorrect: true, targetLevel: 'A2' },
      { text: 'is', isCorrect: false, targetLevel: 'A0' },
    ],
  },
  {
    id: 'p2',
    label: 'Everyday Vocabulary',
    audioPrompt: 'I eat an apple every morning before I catch the train.',
    prompt: '"I eat an _____ every morning before I catch the train."',
    options: [
      { text: 'apple', isCorrect: true, targetLevel: 'A1' },
      { text: 'ticket', isCorrect: false, targetLevel: 'A0' },
      { text: 'station', isCorrect: false, targetLevel: 'A0' },
    ],
  },
  {
    id: 'p3',
    label: 'Polite Conversation',
    audioPrompt: 'I would like a hot coffee, please.',
    prompt: 'Choose the most polite way to order at a café:',
    options: [
      { text: 'Give me coffee now.', isCorrect: false, targetLevel: 'A0' },
      { text: 'I would like a coffee, please.', isCorrect: true, targetLevel: 'A2' },
      { text: 'Where is coffee?', isCorrect: false, targetLevel: 'A1' },
    ],
  },
];

export interface AdminCurriculumUnit {
  id: string;
  title: string;
  meta: string;
  level: CefrLevel;
  published: boolean;
}

export const INITIAL_ADMIN_UNITS: AdminCurriculumUnit[] = [
  {
    id: 'cu-1',
    title: 'A0 Unit 1 — Alphabet & Greetings',
    meta: '12 sentences · Emma & James audio',
    level: 'A0',
    published: true,
  },
  {
    id: 'cu-2',
    title: 'A1 Unit 3 — Ordering Morning Coffee',
    meta: '10 sentences · 8-stage Shadowing ready',
    level: 'A1',
    published: true,
  },
  {
    id: 'cu-3',
    title: 'A1 Unit 4 — Daily Routines & Time',
    meta: '8 sentences · Draft vocabulary pack',
    level: 'A1',
    published: false,
  },
];

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  price: string;
  period: string;
  accent: 'neutral' | 'primary' | 'secondary';
  features: string[];
  cta: string;
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'FREE',
    price: '$0',
    period: '/ mo',
    accent: 'neutral',
    features: [
      'Limited daily lessons',
      'Basic 8-stage Shadowing',
      'Essential A0–A1 vocabulary',
    ],
    cta: 'Select Free Plan',
  },
  {
    id: 'premium',
    name: 'PREMIUM',
    price: '$12',
    period: '/ mo',
    accent: 'primary',
    features: [
      'Full A0–C2 educational library',
      'Both Emma & James AI teachers',
      'Unlimited Shadowing & Stories',
      'Smart Spaced Repetition',
    ],
    cta: 'Upgrade to Premium',
  },
  {
    id: 'family',
    name: 'FAMILY',
    price: '$19',
    period: '/ mo',
    accent: 'secondary',
    features: [
      'Up to 5 learner profiles',
      'Individual CEFR progress tracking',
      'Parental controls & minor safety',
    ],
    cta: 'Select Family Plan',
  },
];

export interface Mission {
  id: string;
  title: string;
  description: string;
  xp: number;
  target: number;
}

export const DAILY_MISSIONS: Mission[] = [
  {
    id: 'shadow_5',
    title: 'Shadow 5 sentences at 1.0x',
    description: 'Practice in Shadowing Studio',
    xp: 50,
    target: 5,
  },
  {
    id: 'review_srs',
    title: 'Review 4 SRS vocabulary cards',
    description: 'Due in Revision Center',
    xp: 30,
    target: 4,
  },
];

export const I18N: Record<LanguageCode, Record<string, string>> = {
  en: {
    brand: 'ENGLISH UNIVERSE',
    tagline: 'Listen. Understand. Repeat.',
    streak: 'Streak',
    level: 'Level',
    active_teacher: 'Active AI Teacher',
    welcome_with: 'Welcome back with',
    listen: 'Listen',
    daily_goal: 'Daily Goal',
    min: 'min',
    continue_learning: 'Continue Learning — A1 Unit 3',
    cefr_path: 'CEFR Path (A0 → C2)',
    placement_test: 'Placement Test',
    tab_modules: 'Explore',
    tab_lessons: 'A0–A1 Units',
    tab_missions: 'Missions',
    mod_shadowing: 'Shadowing Studio',
    mod_shadowing_desc: '8-stage imitation & audio',
    mod_vocab: 'Visual Vocabulary',
    mod_vocab_desc: 'IPA, Arabic & SRS review',
    mod_stories: 'Interactive Stories',
    mod_stories_desc: 'Illustrated scenes & choices',
    mod_ai: 'AI Conversation',
    mod_ai_desc: 'Roleplay with Emma & James',
    vocab_of_day: 'Vocabulary of the Day',
    nav_home: 'Home',
    nav_shadow: 'Shadow',
    nav_vocab: 'Vocab',
    nav_stories: 'Stories',
    nav_admin: 'Admin',
    nav_home_full: 'Dashboard',
    nav_shadow_full: 'Shadowing Studio',
    nav_vocab_full: 'Visual Vocabulary',
    nav_stories_full: 'Stories & AI Partner',
    nav_admin_full: 'Admin & Assessment',
    us_english: 'US English',
    uk_english: 'UK English',
  },
  ar: {
    brand: 'ENGLISH UNIVERSE',
    tagline: 'استمع. افهم. كرر.',
    streak: 'السلسلة',
    level: 'المستوى',
    active_teacher: 'المعلم الذكي النشط',
    welcome_with: 'مرحباً بعودتك مع',
    listen: 'استمع',
    daily_goal: 'الهدف اليومي',
    min: 'دقيقة',
    continue_learning: 'تابع التعلم — A1 الوحدة ٣',
    cefr_path: 'مسار المستويات (A0 → C2)',
    placement_test: 'اختبار تحديد المستوى',
    tab_modules: 'استكشف',
    tab_lessons: 'وحدات A0–A1',
    tab_missions: 'المهام',
    mod_shadowing: 'استوديو التظليل',
    mod_shadowing_desc: 'محاكاة صوتية من ٨ مراحل',
    mod_vocab: 'المفردات البصرية',
    mod_vocab_desc: 'اللفظ الصوتي والمراجعة الذكية',
    mod_stories: 'القصص التفاعلية',
    mod_stories_desc: 'مشاهد مصوّرة واختيارات',
    mod_ai: 'محادثة الذكاء الاصطناعي',
    mod_ai_desc: 'حوار عملي مع إيما وجيمس',
    vocab_of_day: 'مفردة اليوم',
    nav_home: 'الرئيسية',
    nav_shadow: 'تظليل',
    nav_vocab: 'مفردات',
    nav_stories: 'قصص',
    nav_admin: 'الإدارة',
    nav_home_full: 'لوحة التعلم',
    nav_shadow_full: 'استوديو التظليل',
    nav_vocab_full: 'المفردات البصرية',
    nav_stories_full: 'القصص والمحادثة',
    nav_admin_full: 'الإدارة والتقييم',
    us_english: 'إنجليزية أمريكية',
    uk_english: 'إنجليزية بريطانية',
  },
  fr: {
    brand: 'ENGLISH UNIVERSE',
    tagline: 'Écoutez. Comprenez. Répétez.',
    streak: 'Série',
    level: 'Niveau',
    active_teacher: 'Professeur IA actif',
    welcome_with: 'Bon retour avec',
    listen: 'Écouter',
    daily_goal: 'Objectif quotidien',
    min: 'min',
    continue_learning: 'Continuer — A1 Unité 3',
    cefr_path: 'Parcours CECRL (A0 → C2)',
    placement_test: 'Test de niveau',
    tab_modules: 'Explorer',
    tab_lessons: 'Unités A0–A1',
    tab_missions: 'Missions',
    mod_shadowing: 'Studio Shadowing',
    mod_shadowing_desc: 'Imitation audio en 8 étapes',
    mod_vocab: 'Vocabulaire Visuel',
    mod_vocab_desc: 'API, arabe & révision SRS',
    mod_stories: 'Histoires Interactives',
    mod_stories_desc: 'Scènes illustrées & choix',
    mod_ai: 'Conversation IA',
    mod_ai_desc: 'Jeu de rôle avec Emma & James',
    vocab_of_day: 'Mot du jour',
    nav_home: 'Accueil',
    nav_shadow: 'Shadow',
    nav_vocab: 'Vocab',
    nav_stories: 'Histoires',
    nav_admin: 'Admin',
    nav_home_full: 'Tableau de bord',
    nav_shadow_full: 'Studio Shadowing',
    nav_vocab_full: 'Vocabulaire Visuel',
    nav_stories_full: 'Histoires & Partenaire',
    nav_admin_full: 'Admin & Évaluation',
    us_english: 'Anglais US',
    uk_english: 'Anglais UK',
  },
};
