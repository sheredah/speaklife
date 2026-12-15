import type { CefrLevel, LearningGoal } from '@/content/schema/types';

export interface PlacementQuestion {
  id: string;
  level: CefrLevel;
  domain: 'vocabulary' | 'grammar' | 'situation';
  promptAr: string;
  promptEn: string;
  options: string[];
  correctIndex: number;
  explanationAr: string;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pq_a1_1',
    level: 'A1',
    domain: 'situation',
    promptAr: 'بتعرّف نفسك لزميل جديد في الشغل لأول مرة، إيه الجملة الصح؟',
    promptEn: 'Choose the most natural introduction:',
    options: [
      'I am name Ahmed and from Egypt.',
      "Hi, I'm Ahmed. Nice to meet you.",
      'My name Ahmed, hello.',
      'I coming from Egypt today.',
    ],
    correctIndex: 1,
    explanationAr: 'في الإنجليزي بنقول "I\'m Ahmed" أو "My name is Ahmed" مع verb to be.',
  },
  {
    id: 'pq_a1_2',
    level: 'A1',
    domain: 'grammar',
    promptAr: 'عايز تقول إنك بتروح الشغل كل يوم الصبح:',
    promptEn: 'I ___ to work every morning at 8 AM.',
    options: ['going', 'go', 'goes', 'am go'],
    correctIndex: 1,
    explanationAr: 'مع الروتين اليومي بنستخدم المضارع البسيط: I go.',
  },
  {
    id: 'pq_a1_3',
    level: 'A1',
    domain: 'vocabulary',
    promptAr: 'في الكافيه، لو عايز تطلب قهوة بأدب:',
    promptEn: '___ a cup of coffee, please.',
    options: ['I want give', 'Can I have', 'Give to me', 'I take'],
    correctIndex: 1,
    explanationAr: '"Can I have..." أو "I\'d like..." هما الطريقة الطبيعية والمهذبة للطلب.',
  },
  {
    id: 'pq_a2_1',
    level: 'A2',
    domain: 'grammar',
    promptAr: 'بتحكي لزميلك على حاجة حصلت إمبارح في الشغل:',
    promptEn: 'Yesterday, our office printer ___ working.',
    options: ['stops', 'stopped', 'stop', 'was stop'],
    correctIndex: 1,
    explanationAr: 'الماضي البسيط مع yesterday بياخد التصريف التاني: stopped.',
  },
  {
    id: 'pq_a2_2',
    level: 'A2',
    domain: 'situation',
    promptAr: 'هتتأخر على ميعاد أو اجتماع، تبعت تقول إيه بشكل طبيعي؟',
    promptEn: 'Which message sounds natural if you are running late?',
    options: [
      'I will come late because street busy.',
      "Sorry, I'm running about 15 minutes late due to traffic.",
      'Wait me 15 minutes please.',
      'I am delay 15 minutes now.',
    ],
    correctIndex: 1,
    explanationAr: 'تعبير "I\'m running late" هو الأشهر والأكثر طبيعية في المواقف العملية.',
  },
  {
    id: 'pq_a2_3',
    level: 'A2',
    domain: 'vocabulary',
    promptAr: 'عايز تصف جهاز أو نظام إنه سهل الاستخدام:',
    promptEn: 'This new dashboard is very ___ for beginners.',
    options: ['easy to use', 'soft to use', 'light using', 'simple doing'],
    correctIndex: 0,
    explanationAr: 'بنقول easy to use أو user-friendly.',
  },
  {
    id: 'pq_b1_1',
    level: 'B1',
    domain: 'situation',
    promptAr: 'في مقابلة عمل (Interview) ومحتاج ثانية تفكر في السؤال:',
    promptEn: 'Which reply sounds professional when you need a moment to think?',
    options: [
      'Stop a second, my brain loading.',
      "That's a great question. Let me take a moment to organize my thoughts.",
      'Wait, I do not remember now.',
      'Ask me later please.',
    ],
    correctIndex: 1,
    explanationAr: 'جملة إنقاذ احترافية بتديك وقت تفكر من غير ما تبان مرتبك.',
  },
  {
    id: 'pq_b1_2',
    level: 'B1',
    domain: 'grammar',
    promptAr: 'بتتكلم عن خبرتك في مجال شغال فيه من سنتين ولسه مكمل:',
    promptEn: 'I ___ in technical support for two years.',
    options: ['am working', 'have been working', 'work since', 'was worked'],
    correctIndex: 1,
    explanationAr: 'لحدث بدأ في الماضي ولسه مستمر مع "for two years" بنستخدم Present Perfect Continuous.',
  },
  {
    id: 'pq_b1_3',
    level: 'B1',
    domain: 'vocabulary',
    promptAr: 'محتاج توصل لمصدر موثوق أو إنترنت ثابت للشغل:',
    promptEn: 'We need a ___ connection before starting the client call.',
    options: ['reliable', 'rely', 'trusting', 'believed'],
    correctIndex: 0,
    explanationAr: 'reliable معناها موثوق ويمكن الاعتماد عليه.',
  },
  {
    id: 'pq_b2_1',
    level: 'B2',
    domain: 'situation',
    promptAr: 'عايز تختلف باحترام مع مديرك أو زميلك في اجتماع:',
    promptEn: 'Choose the most tactful way to disagree in a meeting:',
    options: [
      'Your idea is completely wrong.',
      'I see your point, however we might run into scalability issues with that approach.',
      'No, I refuse this plan.',
      'That does not make sense at all.',
    ],
    correctIndex: 1,
    explanationAr: 'الاعتراف بوجهة نظر الطرف التاني ("I see your point, however...") بيخلي الاختلاف احترافي.',
  },
  {
    id: 'pq_b2_2',
    level: 'B2',
    domain: 'grammar',
    promptAr: 'بتشرح نتيجة عكسية لحاجة عملتوها من بدري:',
    promptEn: '___ the firewall rules were updated, some users still experienced latency.',
    options: ['Although', 'Despite', 'Because of', 'However'],
    correctIndex: 0,
    explanationAr: 'Although بيجي بعدها جملة كاملة (فاعل + فعل)، بينما Despite بيجي بعدها اسم أو verb-ing.',
  },
  {
    id: 'pq_b2_3',
    level: 'B2',
    domain: 'vocabulary',
    promptAr: 'في تقرير شغل أو أمن معلومات، عايز تقول "يخفف من خطورة المشكلة":',
    promptEn: 'Applying this patch immediately will ___ the risk of unauthorized access.',
    options: ['mitigate', 'decline', 'cancel', 'shrink'],
    correctIndex: 0,
    explanationAr: 'mitigate the risk هو الـ Collocation المهني الدقيق في السياق التقني والإداري.',
  },
];

export interface PlacementResult {
  level: CefrLevel;
  totalScore: number;
  maxScore: number;
  perLevel: Record<CefrLevel, { correct: number; total: number }>;
  weakestDomain: 'vocabulary' | 'grammar' | 'situation';
  summaryAr: string;
}

export function evaluatePlacementTest(
  answers: Record<string, number>
): PlacementResult {
  const perLevel: Record<CefrLevel, { correct: number; total: number }> = {
    A1: { correct: 0, total: 0 },
    A2: { correct: 0, total: 0 },
    B1: { correct: 0, total: 0 },
    B2: { correct: 0, total: 0 },
  };
  const domainWrong: Record<'vocabulary' | 'grammar' | 'situation', number> = {
    vocabulary: 0,
    grammar: 0,
    situation: 0,
  };

  let totalScore = 0;
  for (const q of PLACEMENT_QUESTIONS) {
    perLevel[q.level].total += 1;
    if (answers[q.id] === q.correctIndex) {
      perLevel[q.level].correct += 1;
      totalScore += 1;
    } else {
      domainWrong[q.domain] += 1;
    }
  }

  let level: CefrLevel = 'A1';
  if (totalScore >= 10 && perLevel.B2.correct >= 2) {
    level = 'B2';
  } else if (totalScore >= 7 && perLevel.B1.correct >= 2) {
    level = 'B1';
  } else if (totalScore >= 4 && perLevel.A2.correct >= 1) {
    level = 'A2';
  }

  const weakestDomain = (Object.entries(domainWrong).sort((a, b) => b[1] - a[1])[0]?.[0] ??
    'situation') as 'vocabulary' | 'grammar' | 'situation';

  const summaryMap: Record<CefrLevel, string> = {
    A1: 'بداية ممتازة! هنركز على جمل الحياة اليومية الأساسية وبناء الثقة خطوة بخطوة.',
    A2: 'أساسك كويس جدًا. هنقوي عندك التعبير الطبيعي في الشغل والمواقف اليومية ونمنع الترجمة الحرفية.',
    B1: 'مستواك متوسط عملي. جاهز تتدرب على مقابلات العمل وشرح المشاكل التقنية والاجتماعات بثبات.',
    B2: 'مستوى قوي! هنصقل أسلوبك الاحترافي والتفاوض والاختلاف اللبق والتعبيرات الطبيعية المتقدمة.',
  };

  return {
    level,
    totalScore,
    maxScore: PLACEMENT_QUESTIONS.length,
    perLevel,
    weakestDomain,
    summaryAr: summaryMap[level],
  };
}

export function getSuggestedTracksForLevel(level: CefrLevel): LearningGoal[] {
  if (level === 'A1') return ['everyday', 'travel'];
  if (level === 'A2') return ['everyday', 'work', 'travel'];
  return ['work', 'interviews', 'it_support'];
}
