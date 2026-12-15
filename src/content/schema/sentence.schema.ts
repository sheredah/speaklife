import { z } from 'zod';
import { CefrLevelSchema, ContentStatusSchema, LearningGoalSchema } from './vocabulary.schema';

export const SentenceEntrySchema = z.object({
  id: z.string().min(1),
  intentAr: z.array(z.string().min(2)).min(1),
  intentEn: z.array(z.string().min(2)).min(1),
  natural: z.string().min(2),
  formal: z.string().min(2),
  casual: z.string().min(2),
  arabicMeaning: z.string().min(2),
  usageAr: z.string().min(4),
  expectedReplies: z
    .array(
      z.object({
        en: z.string().min(2),
        ar: z.string().min(2),
      })
    )
    .min(1),
  cefr: CefrLevelSchema,
  category: z.string().min(2),
  tracks: z.array(LearningGoalSchema).min(1),
  relatedVocabLemmas: z.array(z.string()).default([]),
  isRescuePhrase: z.boolean().default(false),
  status: ContentStatusSchema,
});

export type SentenceEntry = z.infer<typeof SentenceEntrySchema>;
