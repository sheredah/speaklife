import type { CefrLevel, DailyMinutes, LearningGoal } from '@/content/schema/types';
import type { SituationEntry } from '@/content/schema/situation.schema';
import type { VocabularyEntry } from '@/content/schema/vocabulary.schema';
import type {
  SavedLibraryItem,
  SituationProgressRecord,
  UserProfileRecord,
  WeaknessRecord,
} from '@/storage/db';

export interface DailyPlanStep {
  id: 'vocab' | 'situation' | 'review';
  titleAr: string;
  subtitleAr: string;
  minutes: number;
  href: string;
  ctaAr: string;
}

export interface DailyLearningPlan {
  totalMinutes: DailyMinutes;
  steps: DailyPlanStep[];
  continueItem: {
    titleAr: string;
    titleEn: string;
    progressPercent: number;
    href: string;
  };
  adaptiveRecommendation: {
    reasonAr: string;
    titleAr: string;
    href: string;
  };
  recommendedWords: VocabularyEntry[];
  recommendedSituations: SituationEntry[];
}

function splitMinutes(total: DailyMinutes): { vocab: number; situation: number; review: number } {
  if (total === 5) return { vocab: 2, situation: 2, review: 1 };
  if (total === 10) return { vocab: 3, situation: 5, review: 2 };
  if (total === 15) return { vocab: 5, situation: 6, review: 4 };
  return { vocab: 10, situation: 12, review: 8 };
}

export function buildPersonalJourney(params: {
  profile: UserProfileRecord;
  situations: SituationEntry[];
  vocabulary: VocabularyEntry[];
  situationsProgress: SituationProgressRecord[];
  savedItems: SavedLibraryItem[];
  weaknesses: WeaknessRecord[];
}): DailyLearningPlan {
  const { profile, situations, vocabulary, situationsProgress, savedItems, weaknesses } = params;
  const mins = splitMinutes(profile.dailyMinutes);
  const goalsSet = new Set<LearningGoal>(profile.goals);

  // Rank situations by user's goal + level + uncompleted status
  const progressMap = new Map(situationsProgress.map((p) => [p.slug, p]));
  const scoredSituations = situations
    .map((s) => {
      const prog = progressMap.get(s.slug);
      const goalMatch = s.tracks.some((t) => goalsSet.has(t)) ? 10 : 0;
      const levelMatch = s.availableLevels.includes(profile.level) ? 5 : 0;
      const alreadyDoneAtLevel = prog?.completedLevels.includes(profile.level) ? -8 : 0;
      const inProgressBoost = prog && !prog.completedLevels.includes(profile.level) ? 4 : 0;
      return {
        situation: s,
        score: goalMatch + levelMatch + alreadyDoneAtLevel + inProgressBoost,
      };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.situation);

  const nextSituation = scoredSituations[0] ?? situations[0];

  // Rank vocabulary by goal + level + not yet saved
  const savedRefs = new Set(savedItems.map((i) => i.refId).filter(Boolean));
  const recommendedWords = vocabulary
    .filter((v) => v.cefr === profile.level || v.tracks.some((t) => goalsSet.has(t)))
    .sort((a, b) => {
      const aSaved = savedRefs.has(a.id) ? 1 : 0;
      const bSaved = savedRefs.has(b.id) ? 1 : 0;
      if (aSaved !== bSaved) return aSaved - bSaved;
      const aLevel = a.cefr === profile.level ? 0 : 1;
      const bLevel = b.cefr === profile.level ? 0 : 1;
      return aLevel - bLevel;
    })
    .slice(0, 6);

  // Determine Continue Learning target
  const latestVisited = situationsProgress[0];
  const continueSit =
    (latestVisited && situations.find((s) => s.slug === latestVisited.slug)) || nextSituation;
  const completedStages = latestVisited?.completedStages.length ?? 0;
  const continueProgress = latestVisited?.completedLevels.includes(profile.level)
    ? 100
    : Math.min(90, Math.max(15, completedStages * 25));

  // Adaptive recommendation based on weaknesses
  const topWeakness = weaknesses[0];
  let adaptiveRecommendation: DailyLearningPlan['adaptiveRecommendation'];
  if (topWeakness) {
    adaptiveRecommendation = {
      reasonAr: `لاحظنا إنك غلطت ${topWeakness.wrongCount} مرة في "${topWeakness.labelAr}"`,
      titleAr: `راجع "${topWeakness.labelEn}" وثبّتها دلوقتي`,
      href:
        topWeakness.category === 'situation'
          ? `/situations/${topWeakness.refId}`
          : savedItems.length > 0
          ? '/review'
          : '/mistakes',
    };
  } else if (savedItems.length > 0) {
    adaptiveRecommendation = {
      reasonAr: `عندك ${savedItems.length} عنصر محفوظ بسياقه في مكتبتك`,
      titleAr: 'اعمل مراجعة سريعة أو اسمع قائمتك في المشغل',
      href: '/library',
    };
  } else {
    adaptiveRecommendation = {
      reasonAr: `مناسب لمستواك (${profile.level}) وأهدافك المختارة`,
      titleAr: `ابدأ بموقف: ${nextSituation?.titleAr ?? 'التعارف'}`,
      href: nextSituation ? `/situations/${nextSituation.slug}` : '/situations',
    };
  }

  const steps: DailyPlanStep[] = [
    {
      id: 'vocab',
      titleAr: 'كلمات جديدة بالسياق',
      subtitleAr: recommendedWords[0]
        ? `ابدأ بكلمة "${recommendedWords[0].headword}" (${recommendedWords[0].arabicEgyptian})`
        : 'اتعلّم كلمات مناسبة لمستواك',
      minutes: mins.vocab,
      href: recommendedWords[0] ? `/vocabulary/${recommendedWords[0].lemma}` : '/vocabulary',
      ctaAr: 'تعلّم الكلمات',
    },
    {
      id: 'situation',
      titleAr: 'موقف حقيقي النهاردة',
      subtitleAr: nextSituation ? nextSituation.titleAr : 'اختار موقف حياتي تتدرب عليه',
      minutes: mins.situation,
      href: nextSituation ? `/situations/${nextSituation.slug}` : '/situations',
      ctaAr: 'ادخل الموقف',
    },
    {
      id: 'review',
      titleAr: 'تثبيت ومراجعة السياق (SRS)',
      subtitleAr:
        savedItems.length > 0
          ? `${savedItems.length} عنصر محفوظ بسياقه جاهز للمراجعة الذكية`
          : 'احفظ كلمات أو جمل من القارئ أو المواقف',
      minutes: mins.review,
      href: savedItems.length > 0 ? '/review' : '/reader',
      ctaAr: savedItems.length > 0 ? 'ابدأ المراجعة الذكية' : 'جرّب القارئ',
    },
  ];

  return {
    totalMinutes: profile.dailyMinutes,
    steps,
    continueItem: {
      titleAr: continueSit?.titleAr ?? 'موقف التحدث مع المدير',
      titleEn: continueSit?.titleEn ?? 'Talking to Your Manager',
      progressPercent: continueProgress,
      href: continueSit ? `/situations/${continueSit.slug}` : '/situations',
    },
    adaptiveRecommendation,
    recommendedWords,
    recommendedSituations: scoredSituations.slice(0, 4),
  };
}

export function computeTrackProgress(params: {
  situations: SituationEntry[];
  situationsProgress: SituationProgressRecord[];
  level: CefrLevel;
}): { goal: LearningGoal; completed: number; total: number }[] {
  const goals: LearningGoal[] = [
    'everyday',
    'work',
    'interviews',
    'it_support',
    'networking',
    'cybersecurity',
    'travel',
  ];
  const progressMap = new Map(params.situationsProgress.map((p) => [p.slug, p]));

  return goals.map((goal) => {
    const trackSituations = params.situations.filter((s) => s.tracks.includes(goal));
    const completed = trackSituations.filter((s) => {
      const p = progressMap.get(s.slug);
      return p && (p.completedLevels.includes(params.level) || p.completedLevels.length > 0);
    }).length;
    return {
      goal,
      completed,
      total: trackSituations.length,
    };
  });
}
