import type { SimTurn } from '@/content/packs/simulator/scenarios';

export interface TrapMatch {
  id: string;
  matchedText: string;
  correctionEn: string;
  explanationAr: string;
}

interface TrapRule {
  id: string;
  pattern: RegExp;
  correctionEn: string;
  explanationAr: string;
}

const EGYPTIAN_TRAP_RULES: TrapRule[] = [
  {
    id: 'trap_am_agree',
    pattern: /\b(i am|i'm|im)\s+agree(d)?\b/i,
    correctionEn: 'I agree',
    explanationAr: 'agree فعل مش صفة — قول I agree من غير am.',
  },
  {
    id: 'trap_discuss_about',
    pattern: /\bdiscuss(ed|ing|es)?\s+about\b/i,
    correctionEn: 'discuss (without "about")',
    explanationAr: 'الفعل discuss بياخد الموضوع على طول بدون about.',
  },
  {
    id: 'trap_explain_me',
    pattern: /\bexplain\s+(me|him|her|us|them)\b/i,
    correctionEn: 'explain [something] to me',
    explanationAr: 'قول explain it to me مش explain me.',
  },
  {
    id: 'trap_arrive_to',
    pattern: /\barrive(d|s)?\s+to\b/i,
    correctionEn: 'arrive at / arrive in',
    explanationAr: 'arrive بتاخد at للمكان الصغير وin للمدينة/الدولة، مش to.',
  },
  {
    id: 'trap_wait_me',
    pattern: /\bwait\s+(me|him|her|us|them)\b/i,
    correctionEn: 'wait for me',
    explanationAr: 'الفعل wait محتاج حرف الجر for قبل الشخص: wait for me.',
  },
  {
    id: 'trap_repeat_again',
    pattern: /\brepeat\s+(it\s+)?again\b/i,
    correctionEn: 'say that again / repeat that',
    explanationAr: 'repeat معناها أصلًا "تاني"، فـ again معاها حشو.',
  },
  {
    id: 'trap_good_in',
    pattern: /\bgood\s+in\b/i,
    correctionEn: 'good at',
    explanationAr: 'للمهارات والشطارة بنقول good at مش good in.',
  },
  {
    id: 'trap_depend_of',
    pattern: /\bdepend(s|ed|ing)?\s+of\b/i,
    correctionEn: 'depend on',
    explanationAr: 'depend بتاخد حرف الجر on مش of.',
  },
  {
    id: 'trap_open_light',
    pattern: /\b(open|close)\s+the\s+(light|lights|tv|ac|computer|laptop)\b/i,
    correctionEn: 'turn on / turn off the light',
    explanationAr: 'الأجهزة والنور بتاخد turn on / turn off مش open/close.',
  },
  {
    id: 'trap_make_mistake_do',
    pattern: /\b(did|do|doing)\s+(a\s+)?mistake(s)?\b/i,
    correctionEn: 'make a mistake',
    explanationAr: 'الغلطات بتاخد الفعل make مش do.',
  },
  {
    id: 'trap_make_favor',
    pattern: /\bmake\s+(me|him|her|us)\s+a\s+favor\b/i,
    correctionEn: 'do me a favor',
    explanationAr: 'الخدمة بتاخد do: do me a favor.',
  },
  {
    id: 'trap_borrow_me',
    pattern: /\bborrow\s+me\b/i,
    correctionEn: 'lend me',
    explanationAr: 'لو بتطلب حد يسلفك قول lend me (أو Can I borrow from you).',
  },
  {
    id: 'trap_have_years',
    pattern: /\bi\s+have\s+\d+\s+years\b/i,
    correctionEn: 'I am ... years old',
    explanationAr: 'العمر بالإنجليزي بياخد I am ... years old مش I have.',
  },
  {
    id: 'trap_despite_of',
    pattern: /\bdespite\s+of\b/i,
    correctionEn: 'despite (or in spite of)',
    explanationAr: 'despite مبتاخدش of أبدًا.',
  },
  {
    id: 'trap_look_forward_base',
    pattern: /\blook(ing)?\s+forward\s+to\s+(meet|hear|see|work|talk)\b/i,
    correctionEn: 'look forward to + verb-ing (e.g., meeting / hearing)',
    explanationAr: 'بعد look forward to لازم الفعل ياخد ing.',
  },
  {
    id: 'trap_i_fine_thank_you',
    pattern: /\bi\s+am\s+fine,?\s*thank\s+you,?\s*(and\s+you)?\b/i,
    correctionEn: 'Doing pretty well, thanks! How about you?',
    explanationAr: 'جملة I am fine, thank you, and you? مدرسية جدًا — بدّلها بـ Pretty good / Can’t complain.',
  },
];

export function detectEgyptianTraps(text: string): TrapMatch[] {
  const matches: TrapMatch[] = [];
  for (const rule of EGYPTIAN_TRAP_RULES) {
    const m = text.match(rule.pattern);
    if (m) {
      matches.push({
        id: rule.id,
        matchedText: m[0],
        correctionEn: rule.correctionEn,
        explanationAr: rule.explanationAr,
      });
    }
  }
  return matches;
}

export interface FreeResponseEvaluation {
  score: number; // 0-100
  tier: 'weak' | 'natural' | 'pro';
  traps: TrapMatch[];
  matchedKeywords: string[];
  feedbackAr: string;
  upgradeEn: string;
}

export function evaluateFreeResponse(
  userText: string,
  turn: SimTurn
): FreeResponseEvaluation {
  const cleaned = userText.trim();
  const traps = detectEgyptianTraps(cleaned);

  if (cleaned.length < 4) {
    return {
      score: 10,
      tier: 'weak',
      traps,
      matchedKeywords: [],
      feedbackAr: 'الرد قصير جدًا — حاول تكتب جملة كاملة واضحة أو جرّب صياغة من التلميح.',
      upgradeEn: turn.naturalUpgradeEn,
    };
  }

  const lower = cleaned.toLowerCase();
  const matchedKeywords = turn.expectedKeywords.filter((kw) => lower.includes(kw.toLowerCase()));
  const wordCount = cleaned.split(/\s+/).filter(Boolean).length;

  let score = 45;
  if (wordCount >= 6) score += 15;
  if (wordCount >= 12) score += 10;
  score += Math.min(30, matchedKeywords.length * 12);
  score -= traps.length * 20;
  score = Math.max(15, Math.min(100, score));

  let tier: FreeResponseEvaluation['tier'] = 'weak';
  if (score >= 78 && traps.length === 0) tier = 'pro';
  else if (score >= 55 && traps.length === 0) tier = 'natural';

  let feedbackAr = '';
  if (traps.length > 0) {
    feedbackAr = `فكرتك وصلت، بس خلي بالك لقطنا ${traps.length} غلطة ترجمة مصرية شائعة تقدر تصلحها وتطلع الجملة أنضف بكتير.`;
  } else if (tier === 'pro') {
    feedbackAr = 'رد ممتاز ومقنع جدًا! استخدمت كلمات مناسبة للموقف بأسلوب طبيعي وسلس.';
  } else if (tier === 'natural') {
    feedbackAr = 'كويس جدًا وواضح! تقدر كمان تخليه أنعم وأقوى بالشكل الاحترافي المقترح تحت.';
  } else {
    feedbackAr = 'محاولة كويسة، حاول تستخدم كلمات أوضح مرتبطة بسياق الموقف وطوّل جملتك خطوة بسيطة.';
  }

  return {
    score,
    tier,
    traps,
    matchedKeywords,
    feedbackAr,
    upgradeEn: tier === 'pro' ? turn.proUpgradeEn : turn.naturalUpgradeEn,
  };
}
