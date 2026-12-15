import { z } from 'zod';
import { CefrLevelSchema, ContentStatusSchema, LearningGoalSchema } from './vocabulary.schema';

export const ExpressionKindSchema = z.enum([
  'phrasal_verb',
  'collocation',
  'idiom',
  'chunk',
]);

export const ExpressionEntrySchema = z.object({
  id: z.string().min(1),
  kind: ExpressionKindSchema,
  expression: z.string().min(2),
  cefr: CefrLevelSchema,
  arabicEgyptian: z.string().min(2),
  usageAr: z.string().min(4),
  exampleEn: z.string().min(4),
  exampleAr: z.string().min(2),
  register: z.enum(['formal', 'neutral', 'informal']).default('neutral'),
  tracks: z.array(LearningGoalSchema).min(1),
  relatedSituationSlugs: z.array(z.string()).default([]),
  status: ContentStatusSchema,
});

export type ExpressionKind = z.infer<typeof ExpressionKindSchema>;
export type ExpressionEntry = z.infer<typeof ExpressionEntrySchema>;
