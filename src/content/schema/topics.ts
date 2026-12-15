import type { LearningGoal } from './types';

export const VOCAB_TOPIC_IDS = [
  'daily_routine',
  'family_friends',
  'home_housing',
  'food_cooking',
  'restaurants_cafes',
  'shopping_fashion',
  'money_banking',
  'health_medical',
  'fitness_gym',
  'travel_airport',
  'city_transport',
  'weather_nature',
  'entertainment_hobbies',
  'education_learning',
  'work_career',
  'interviews_communication',
  'emotions_personality',
  'tech_it_support',
  'networking_infra',
  'cybersecurity',
] as const;

export type VocabTopicId = (typeof VOCAB_TOPIC_IDS)[number];

export interface VocabTopicMeta {
  id: VocabTopicId;
  titleAr: string;
  titleEn: string;
  descAr: string;
  playlistCoverageAr: string;
  icon: string;
  palette: 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky' | 'violet';
  defaultTracks: LearningGoal[];
}

export const VOCAB_TOPICS: VocabTopicMeta[] = [
  {
    id: 'daily_routine',
    titleAr: 'الروتين اليومي والوقت',
    titleEn: 'Daily Routine & Time',
    descAr: 'يومي من الصبح لليل، العادات، الإجازات الأسبوعية، وإدارة الوقت.',
    playlistCoverageAr: 'My Day · Morning & Evening Routine · Weekend Routine · Household Chores',
    icon: 'clock',
    palette: 'indigo',
    defaultTracks: ['everyday'],
  },
  {
    id: 'family_friends',
    titleAr: 'العائلة والأصدقاء والمناسبات',
    titleEn: 'Family, Friends & Social',
    descAr: 'كلامك مع أهلك، الأجداد، صحابك، الزيارات، والأفراح والمناسبات.',
    playlistCoverageAr: 'My Family · Mom · Grandparents · Best Friend · Wedding · Pets',
    icon: 'users',
    palette: 'rose',
    defaultTracks: ['everyday'],
  },
  {
    id: 'home_housing',
    titleAr: 'البيت وتأجير الشقق',
    titleEn: 'Home, Rooms & Renting',
    descAr: 'وصف بيتك، الأوض، تأجير شقة، العفش، والتصليحات المنزلية.',
    playlistCoverageAr: 'My House · My New House · Renting an Apartment · Household Chores',
    icon: 'home',
    palette: 'amber',
    defaultTracks: ['everyday', 'travel'],
  },
  {
    id: 'food_cooking',
    titleAr: 'الأكل والمطبخ والسوبر ماركت',
    titleEn: 'Food, Cooking & Groceries',
    descAr: 'تحضير الغدا والعشا، أدوات المطبخ، المكونات، والتسوق الغذائي.',
    playlistCoverageAr: 'Dinner Preparation · My Kitchen · Going to a Supermarket',
    icon: 'utensils',
    palette: 'emerald',
    defaultTracks: ['everyday', 'travel'],
  },
  {
    id: 'restaurants_cafes',
    titleAr: 'المطاعم والكافيهات والطلبات',
    titleEn: 'Restaurants, Cafes & Orders',
    descAr: 'طلب القهوة والوجبات السريعة، الحجز، التعديل على الطلب، ودفع الحساب.',
    playlistCoverageAr: 'At the Restaurant · Order Coffee · Order Fast Food',
    icon: 'coffee',
    palette: 'amber',
    defaultTracks: ['everyday', 'travel'],
  },
  {
    id: 'shopping_fashion',
    titleAr: 'التسوق والملابس والحلاقة',
    titleEn: 'Shopping, Fashion & Grooming',
    descAr: 'الشراء من المول، المقاسات، الخصومات، الاسترجاع، وعند الحلاق.',
    playlistCoverageAr: 'Shopping Adventure · Shopping at the Mall · Getting a Haircut',
    icon: 'shoppingBag',
    palette: 'violet',
    defaultTracks: ['everyday', 'travel'],
  },
  {
    id: 'money_banking',
    titleAr: 'البنوك والفلوس والمصاريف',
    titleEn: 'Money, Banking & Bills',
    descAr: 'فتح حساب، التحويلات، الكروت، الميزانية، الفواتير، والتفاوض المالي.',
    playlistCoverageAr: 'Going to the Bank · Financial · Numbers · Rent & Bills',
    icon: 'wallet',
    palette: 'emerald',
    defaultTracks: ['everyday', 'work'],
  },
  {
    id: 'health_medical',
    titleAr: 'الصحة والطبيب والصيدلية',
    titleEn: 'Health, Doctor & Pharmacy',
    descAr: 'وصف الأعراض، الكشف في المستشفى، الأدوية، وحجز المواعيد الطبية.',
    playlistCoverageAr: 'My Son is Sick · Going to the Hospital · Pharmacy / Drugstore',
    icon: 'stethoscope',
    palette: 'rose',
    defaultTracks: ['everyday', 'travel'],
  },
  {
    id: 'fitness_gym',
    titleAr: 'الجيم والرياضة واللياقة',
    titleEn: 'Gym, Fitness & Habits',
    descAr: 'التمرين، الأوزان، الكارديو، النوم الصحي، والأكل المتوازن.',
    playlistCoverageAr: 'Going to the Gym · Staying Healthy · Daily Habits',
    icon: 'dumbbell',
    palette: 'emerald',
    defaultTracks: ['everyday'],
  },
  {
    id: 'travel_airport',
    titleAr: 'السفر والمطار والفندق',
    titleEn: 'Travel, Airport & Hotels',
    descAr: 'حجز الطيران، الجوازات، الشنط، إجراءات الفندق، وجولات السياحة.',
    playlistCoverageAr: 'At the Airport · At the Hotel · London Tour · Trip to New York',
    icon: 'plane',
    palette: 'sky',
    defaultTracks: ['travel'],
  },
  {
    id: 'city_transport',
    titleAr: 'المدينة والمواصلات والبنزينة',
    titleEn: 'City, Commute & Transport',
    descAr: 'القطار، الأتوبيس، المترو، محطة البنزين، وسط البلد، والسؤال عن الطريق.',
    playlistCoverageAr: 'My City · Downtown · Public Transportation · Train · Gas Station',
    icon: 'bus',
    palette: 'sky',
    defaultTracks: ['everyday', 'travel'],
  },
  {
    id: 'weather_nature',
    titleAr: 'الطقس وفصول السنة والبيئة',
    titleEn: 'Weather, Seasons & Environment',
    descAr: 'حالة الجو، الفصول الأربعة، الزحمة، والطبيعة والبيئة.',
    playlistCoverageAr: 'Seasons of the Year · Talk about the Weather',
    icon: 'cloudSun',
    palette: 'sky',
    defaultTracks: ['everyday', 'travel'],
  },
  {
    id: 'entertainment_hobbies',
    titleAr: 'السينما والألعاب والهوايات',
    titleEn: 'Movies, Hobbies & Free Time',
    descAr: 'حجز تذكرة سينما، الأفلام، الألعاب، القراءة، ووقت الفراغ.',
    playlistCoverageAr: 'Going to the Movies · Cinema · Weekend Hobbies · Animals',
    icon: 'film',
    palette: 'violet',
    defaultTracks: ['everyday'],
  },
  {
    id: 'education_learning',
    titleAr: 'الدراسة والجامعة وتطوير الذات',
    titleEn: 'Education, Study & Skills',
    descAr: 'الجامعة، المذاكرة، التأخير، الامتحانات، الكورسات، واكتساب مهارات.',
    playlistCoverageAr: 'College Daily Routine · Late for School · How I Improve My English',
    icon: 'graduationCap',
    palette: 'indigo',
    defaultTracks: ['everyday', 'work'],
  },
  {
    id: 'work_career',
    titleAr: 'الشغل والاجتماعات والإيميلات',
    titleEn: 'Work, Meetings & Career',
    descAr: 'التواصل مع المدير، التسليمات، الإجازات، الإيميلات الرسمية، وإدارة الضغط.',
    playlistCoverageAr: 'My Job · A Day at Work · What Do You Do for a Living · Sleeping at Work',
    icon: 'briefcase',
    palette: 'indigo',
    defaultTracks: ['work'],
  },
  {
    id: 'interviews_communication',
    titleAr: 'الإنترفيو والتعريف بالنفس والإقناع',
    titleEn: 'Interviews & Natural Speaking',
    descAr: 'تقديم نفسك باحتراف، أسئلة الـ HR، سرد الإنجازات، والنقاشات B1/B2.',
    playlistCoverageAr: 'My Introduction · Myself · How to Introduce Yourself · Speak Confidently',
    icon: 'message',
    palette: 'amber',
    defaultTracks: ['interviews', 'work'],
  },
  {
    id: 'emotions_personality',
    titleAr: 'المشاعر والطباع والآراء (B1–B2)',
    titleEn: 'Emotions, Opinions & Mindsets',
    descAr: 'وصف شخصيتك، مشاعرك الدقيقة، القلق والثقة، وإبداء الرأي والاختلاف بأدب.',
    playlistCoverageAr: 'Everyday Emotions · Opinions · Agreeing & Disagreeing Naturally',
    icon: 'heart',
    palette: 'rose',
    defaultTracks: ['everyday', 'interviews'],
  },
  {
    id: 'tech_it_support',
    titleAr: 'الدعم الفني والتكنولوجيا (IT Support)',
    titleEn: 'IT Support, OS & Hardware',
    descAr: 'تذاكر الدعم، استكشاف الأعطال، الويندوز، الطابعات، البريد، والتصعيد.',
    playlistCoverageAr: 'Help Desk Tickets · Troubleshooting · Printers · Accounts & VPN',
    icon: 'wrench',
    palette: 'indigo',
    defaultTracks: ['it_support', 'work'],
  },
  {
    id: 'networking_infra',
    titleAr: 'الشبكات والبنية التحتية (Networking)',
    titleEn: 'Networking & Infrastructure',
    descAr: 'الراوترات، السويتشات، DNS/DHCP، VLAN، التتبع، واستقرار الشبكة.',
    playlistCoverageAr: 'DNS & DHCP · Latency & Packet Loss · Switches & Routing · Topologies',
    icon: 'network',
    palette: 'sky',
    defaultTracks: ['networking', 'it_support'],
  },
  {
    id: 'cybersecurity',
    titleAr: 'الأمن السيبراني وحماية الأنظمة',
    titleEn: 'Cybersecurity & Security Ops',
    descAr: 'الثغرات، التصيد، الـ SOC، التشفير، الصلاحيات، وتقارير المخاطر.',
    playlistCoverageAr: 'SOC Alerts · Vulnerabilities · Incident Response · Access Control',
    icon: 'shield',
    palette: 'emerald',
    defaultTracks: ['cybersecurity', 'it_support'],
  },
];

export const VOCAB_TOPIC_MAP = new Map<VocabTopicId, VocabTopicMeta>(
  VOCAB_TOPICS.map((t) => [t.id, t])
);

const LEGACY_TOPIC_ALIASES: Record<string, VocabTopicId> = {
  daily: 'daily_routine',
  time: 'daily_routine',
  routine: 'daily_routine',
  family: 'family_friends',
  relationships: 'family_friends',
  social: 'family_friends',
  greetings: 'interviews_communication',
  identity: 'interviews_communication',
  communication: 'interviews_communication',
  politeness: 'interviews_communication',
  interviews: 'interviews_communication',
  emotions: 'emotions_personality',
  plans: 'daily_routine',
  food: 'restaurants_cafes',
  restaurants: 'restaurants_cafes',
  shopping: 'shopping_fashion',
  money: 'money_banking',
  health: 'health_medical',
  travel: 'travel_airport',
  directions: 'city_transport',
  transport: 'city_transport',
  learning: 'education_learning',
  work: 'work_career',
  tech: 'tech_it_support',
  it_support: 'tech_it_support',
  support: 'tech_it_support',
  networking: 'networking_infra',
  security: 'cybersecurity',
  cybersecurity: 'cybersecurity',
};

const TRACK_FALLBACK_TOPIC: Record<LearningGoal, VocabTopicId> = {
  everyday: 'daily_routine',
  work: 'work_career',
  interviews: 'interviews_communication',
  it_support: 'tech_it_support',
  networking: 'networking_infra',
  cybersecurity: 'cybersecurity',
  travel: 'travel_airport',
};

export function normalizeTopicIds(
  rawTopics: string[],
  tracks: LearningGoal[] = []
): VocabTopicId[] {
  const result = new Set<VocabTopicId>();
  for (const raw of rawTopics) {
    const key = raw.trim().toLowerCase();
    if (VOCAB_TOPIC_MAP.has(key as VocabTopicId)) {
      result.add(key as VocabTopicId);
    } else if (LEGACY_TOPIC_ALIASES[key]) {
      result.add(LEGACY_TOPIC_ALIASES[key]);
    }
  }
  if (result.size === 0) {
    for (const tr of tracks) {
      result.add(TRACK_FALLBACK_TOPIC[tr]);
    }
  }
  if (result.size === 0) {
    result.add('daily_routine');
  }
  return Array.from(result);
}

export function getTopicMeta(id: string): VocabTopicMeta | undefined {
  return VOCAB_TOPIC_MAP.get(id as VocabTopicId);
}
