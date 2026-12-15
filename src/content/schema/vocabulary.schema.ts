import { z } from 'zod';

export const CefrLevelSchema = z.enum(['A1', 'A2', 'B1', 'B2']);

export const LearningGoalSchema = z.enum([
  'everyday',
  'work',
  'interviews',
  'it_support',
  'networking',
  'cybersecurity',
  'travel',
]);

export const ContentStatusSchema = z.enum(['draft', 'reviewed', 'approved']);

export const PartOfSpeechSchema = z.enum([
  'noun',
  'verb',
  'adjective',
  'adverb',
  'preposition',
  'conjunction',
  'pronoun',
  'phrase',
]);

export const VisualDescriptorSchema = z.object({
  kind: z.enum(['concrete', 'action', 'emotion', 'concept']),
  palette: z.string().min(1),
  icon: z.string().min(1),
  sceneAr: z.string().min(4),
});

export const VocabularyEntrySchema = z.object({
  id: z.string().min(1),
  lemma: z.string().min(1).regex(/^[a-z0-9-]+$/, 'lemma must be lowercase alphanumeric/hyphen'),
  headword: z.string().min(1),
  inflections: z.array(z.string()).default([]),
  pos: PartOfSpeechSchema,
  cefr: CefrLevelSchema,
  ipa: z.string().min(2),
  arabicEgyptian: z.string().min(2),
  simpleEnglishDef: z.string().min(4),
  visual: VisualDescriptorSchema,
  example: z.object({
    en: z.string().min(4),
    ar: z.string().min(2),
  }),
  extraSenses: z
    .array(
      z.object({
        meaningAr: z.string().min(2),
        defEn: z.string().min(4),
        exampleEn: z.string().min(4),
        exampleAr: z.string().min(2),
      })
    )
    .default([]),
  collocations: z.array(z.string().min(2)).min(1),
  synonyms: z
    .array(
      z.object({
        word: z.string().min(1),
        diffAr: z.string().min(2),
      })
    )
    .default([]),
  antonyms: z.array(z.string()).default([]),
  wordFamily: z
    .array(
      z.object({
        word: z.string().min(1),
        pos: z.string().min(1),
        ar: z.string().min(2),
      })
    )
    .default([]),
  relatedPhrasalVerbs: z.array(z.string()).default([]),
  confusableWords: z
    .array(
      z.object({
        word: z.string().min(1),
        diffAr: z.string().min(2),
      })
    )
    .default([]),
  commonMistakes: z
    .array(
      z.object({
        wrong: z.string().min(2),
        right: z.string().min(2),
        whyAr: z.string().min(4),
      })
    )
    .default([]),
  register: z.enum(['formal', 'neutral', 'informal']).default('neutral'),
  topics: z.array(z.string().min(1)).min(1),
  tracks: z.array(LearningGoalSchema).min(1),
  relatedSituationSlugs: z.array(z.string()).default([]),
  audio: z
    .object({
      us: z.string().optional(),
      uk: z.string().optional(),
    })
    .default({}),
  status: ContentStatusSchema,
});

export type VocabularyEntry = z.infer<typeof VocabularyEntrySchema>;
