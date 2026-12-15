import { z } from 'zod';
import { CefrLevelSchema, ContentStatusSchema, LearningGoalSchema } from './vocabulary.schema';

export const SituationCategorySchema = z.enum([
  'everyday_life',
  'family_friends',
  'work_professional',
  'job_interviews',
  'food_restaurants',
  'travel_transport',
  'shopping_money',
  'education_learning',
  'health_appointments',
  'technology_digital',
  'it_support',
  'networking',
  'cybersecurity',
  'business_communication',
  'public_unexpected',
  'advanced_discussions',
]);

export const RoleplayOptionSchema = z.object({
  id: z.string().min(1),
  textEn: z.string().min(2),
  textAr: z.string().min(2),
  register: z.enum(['formal', 'natural', 'casual']),
  quality: z.enum(['best', 'acceptable', 'needs_work']),
  feedbackAr: z.string().min(4),
  nextNodeId: z.string().nullable(),
});

export const RoleplayNodeSchema = z.object({
  id: z.string().min(1),
  partnerName: z.string().min(1),
  partnerLineEn: z.string().min(2),
  partnerLineAr: z.string().min(2),
  options: z.array(RoleplayOptionSchema).min(2),
});

export const SituationLevelBlockSchema = z.object({
  levelSummaryAr: z.string().min(4),
  vocabLemmas: z.array(z.string().min(1)).min(2),
  essentialExpressions: z
    .array(
      z.object({
        natural: z.string().min(2),
        formal: z.string().min(2),
        casual: z.string().min(2),
        ar: z.string().min(2),
      })
    )
    .min(2),
  dialogue: z
    .array(
      z.object({
        id: z.string().min(1),
        speaker: z.string().min(1),
        roleAr: z.string().min(1),
        en: z.string().min(2),
        ar: z.string().min(2),
      })
    )
    .min(4),
  expectedResponses: z
    .array(
      z.object({
        en: z.string().min(2),
        ar: z.string().min(2),
        whenAr: z.string().min(2),
      })
    )
    .min(2),
  egyptianMistakes: z
    .array(
      z.object({
        wrong: z.string().min(2),
        right: z.string().min(2),
        whyAr: z.string().min(4),
      })
    )
    .min(1),
  grammarTip: z.object({
    titleAr: z.string().min(2),
    ruleId: z.string().min(1),
    explanationAr: z.string().min(4),
    exampleEn: z.string().min(2),
    exampleAr: z.string().min(2),
  }),
  comprehensionQuiz: z
    .array(
      z.object({
        id: z.string().min(1),
        questionAr: z.string().min(4),
        options: z.array(z.string().min(1)).min(3),
        correctIndex: z.number().int().min(0),
        explanationAr: z.string().min(4),
      })
    )
    .min(2),
  branchingRoleplay: z.array(RoleplayNodeSchema).min(2),
  realLifeChallengeAr: z.string().min(6),
  rescuePhraseIds: z.array(z.string()).default([]),
});

export const SituationEntrySchema = z.object({
  slug: z.string().min(2),
  titleEn: z.string().min(2),
  titleAr: z.string().min(2),
  category: SituationCategorySchema,
  tracks: z.array(LearningGoalSchema).min(1),
  overviewAr: z.string().min(6),
  objectivesAr: z.array(z.string().min(4)).min(2),
  isFullMultiLevel: z.boolean(),
  availableLevels: z.array(CefrLevelSchema).min(1),
  levels: z.object({
    A1: SituationLevelBlockSchema.optional(),
    A2: SituationLevelBlockSchema.optional(),
    B1: SituationLevelBlockSchema.optional(),
    B2: SituationLevelBlockSchema.optional(),
  }),
  status: ContentStatusSchema,
});

export type SituationCategory = z.infer<typeof SituationCategorySchema>;
export type RoleplayNode = z.infer<typeof RoleplayNodeSchema>;
export type SituationLevelBlock = z.infer<typeof SituationLevelBlockSchema>;
export type SituationEntry = z.infer<typeof SituationEntrySchema>;

export const SITUATION_CATEGORY_LABELS: Record<SituationCategory, string> = {
  everyday_life: 'الحياة اليومية',
  family_friends: 'الأهل والأصحاب',
  work_professional: 'الشغل والحياة المهنية',
  job_interviews: 'مقابلات العمل',
  food_restaurants: 'المطاعم والكافيهات',
  travel_transport: 'السفر والمواصلات',
  shopping_money: 'التسوق والبنك',
  education_learning: 'الدراسة والتعلم',
  health_appointments: 'الصحة والطبيب',
  technology_digital: 'التكنولوجيا والحياة الرقمية',
  it_support: 'الدعم الفني (IT Support)',
  networking: 'الشبكات (Networking)',
  cybersecurity: 'الأمن السيبراني (Cybersecurity)',
  business_communication: 'التواصل والبيزنس',
  public_unexpected: 'مواقف عامة ومفاجئة',
  advanced_discussions: 'نقاشات متقدمة (B2)',
};
