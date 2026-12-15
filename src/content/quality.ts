import { z } from 'zod';
import { CEFR_LEVELS, type CefrLevel } from './schema/types';
import { VOCAB_TOPIC_IDS, normalizeTopicIds, type VocabTopicId } from './schema/topics';
import { VocabularyEntrySchema, type VocabularyEntry } from './schema/vocabulary.schema';
import { ExpressionEntrySchema, type ExpressionEntry, type ExpressionKind } from './schema/expressions.schema';
import { SentenceEntrySchema, type SentenceEntry } from './schema/sentence.schema';
import { SituationEntrySchema, type SituationEntry } from './schema/situation.schema';
import { MistakeEntrySchema, type MistakeCategory, type MistakeEntry } from './schema/mistake.schema';

export const ROADMAP_VOCAB_TARGETS: Record<CefrLevel, number> = {
  A1: 700,
  A2: 1000,
  B1: 1600,
  B2: 2200,
};

export const ROADMAP_TOTAL_VOCAB_TARGET = 5500;

export const ROADMAP_EXPRESSION_TARGETS: Record<ExpressionKind, number> = {
  phrasal_verb: 500,
  collocation: 1000,
  idiom: 300,
  chunk: 700,
};

export interface ContentValidationIssue {
  scope: 'vocabulary' | 'expressions' | 'sentences' | 'situations' | 'mistakes';
  id: string;
  message: string;
}

export interface ContentProgressReport {
  isValid: boolean;
  issues: ContentValidationIssue[];
  vocabulary: {
    total: number;
    approved: number;
    reviewed: number;
    draft: number;
    b1b2Count: number;
    byLevel: Record<CefrLevel, { actual: number; approved: number; roadmapTarget: number }>;
    byTopic: Record<VocabTopicId, { total: number; b1b2Count: number }>;
    duplicateLemmas: string[];
    inflectionCollisions: string[];
    completenessPercent: number;
    missingAudioCount: number;
  };
  expressions: {
    total: number;
    approved: number;
    byKind: Record<ExpressionKind, { actual: number; approved: number; roadmapTarget: number }>;
  };
  sentences: {
    total: number;
    approved: number;
    rescuePhrases: number;
  };
  situations: {
    total: number;
    approved: number;
    fullMultiLevelCount: number;
    firstTwelveAllFull: boolean;
  };
  mistakes: {
    total: number;
    approved: number;
    byCategory: Record<MistakeCategory, number>;
  };
}

export interface CorpusInput {
  vocabulary: unknown[];
  expressions: unknown[];
  sentences: unknown[];
  situations: unknown[];
  mistakes?: unknown[];
}

export function validateContentCorpus(corpus: CorpusInput): {
  report: ContentProgressReport;
  vocabulary: VocabularyEntry[];
  expressions: ExpressionEntry[];
  sentences: SentenceEntry[];
  situations: SituationEntry[];
  mistakes: MistakeEntry[];
} {
  const issues: ContentValidationIssue[] = [];

  const vocabulary: VocabularyEntry[] = [];
  for (let i = 0; i < corpus.vocabulary.length; i++) {
    const parsed = VocabularyEntrySchema.safeParse(corpus.vocabulary[i]);
    if (!parsed.success) {
      issues.push({
        scope: 'vocabulary',
        id: String((corpus.vocabulary[i] as { id?: string })?.id ?? i),
        message: parsed.error.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; '),
      });
    } else {
      const normalized = {
        ...parsed.data,
        topics: normalizeTopicIds(parsed.data.topics, parsed.data.tracks),
      };
      vocabulary.push(normalized);
    }
  }

  const expressions: ExpressionEntry[] = [];
  for (let i = 0; i < corpus.expressions.length; i++) {
    const parsed = ExpressionEntrySchema.safeParse(corpus.expressions[i]);
    if (!parsed.success) {
      issues.push({
        scope: 'expressions',
        id: String((corpus.expressions[i] as { id?: string })?.id ?? i),
        message: parsed.error.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; '),
      });
    } else {
      expressions.push(parsed.data);
    }
  }

  const sentences: SentenceEntry[] = [];
  for (let i = 0; i < corpus.sentences.length; i++) {
    const parsed = SentenceEntrySchema.safeParse(corpus.sentences[i]);
    if (!parsed.success) {
      issues.push({
        scope: 'sentences',
        id: String((corpus.sentences[i] as { id?: string })?.id ?? i),
        message: parsed.error.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; '),
      });
    } else {
      sentences.push(parsed.data);
    }
  }

  const situations: SituationEntry[] = [];
  for (let i = 0; i < corpus.situations.length; i++) {
    const parsed = SituationEntrySchema.safeParse(corpus.situations[i]);
    if (!parsed.success) {
      issues.push({
        scope: 'situations',
        id: String((corpus.situations[i] as { slug?: string })?.slug ?? i),
        message: parsed.error.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; '),
      });
    } else {
      situations.push(parsed.data);
    }
  }

  // Duplicate lemma & inflection collision checks
  const seenLemmas = new Set<string>();
  const duplicateLemmas: string[] = [];
  const allInflections = new Map<string, string>();
  for (const v of vocabulary) {
    const key = v.lemma.toLowerCase();
    if (seenLemmas.has(key)) {
      duplicateLemmas.push(key);
      issues.push({
        scope: 'vocabulary',
        id: v.id,
        message: `Duplicate lemma "${key}"`,
      });
    }
    seenLemmas.add(key);

    for (const inf of v.inflections) {
      const infKey = inf.toLowerCase().trim();
      if (infKey && infKey !== key && !allInflections.has(infKey)) {
        allInflections.set(infKey, key);
      }
    }
  }

  const inflectionCollisions: string[] = [];
  for (const v of vocabulary) {
    const key = v.lemma.toLowerCase();
    const ownerLemma = allInflections.get(key);
    if (ownerLemma && ownerLemma !== key) {
      inflectionCollisions.push(`${key} (inflection of ${ownerLemma})`);
      issues.push({
        scope: 'vocabulary',
        id: v.id,
        message: `Headword "${key}" duplicates inflection of "${ownerLemma}"`,
      });
    }
  }

  // Per-level vocab metrics
  const byLevel = {} as Record<CefrLevel, { actual: number; approved: number; roadmapTarget: number }>;
  for (const lvl of CEFR_LEVELS) {
    const list = vocabulary.filter((v) => v.cefr === lvl);
    byLevel[lvl] = {
      actual: list.length,
      approved: list.filter((v) => v.status === 'approved').length,
      roadmapTarget: ROADMAP_VOCAB_TARGETS[lvl],
    };
  }

  let completeFields = 0;
  let missingAudioCount = 0;
  for (const v of vocabulary) {
    const hasCore =
      Boolean(v.arabicEgyptian) &&
      Boolean(v.simpleEnglishDef) &&
      Boolean(v.example.en) &&
      Boolean(v.example.ar) &&
      v.collocations.length > 0 &&
      Boolean(v.visual.sceneAr);
    if (hasCore) completeFields++;
    if (!v.audio.us && !v.audio.uk) missingAudioCount++;
  }

  // Expressions metrics
  const kinds: ExpressionKind[] = ['phrasal_verb', 'collocation', 'idiom', 'chunk'];
  const byKind = {} as Record<ExpressionKind, { actual: number; approved: number; roadmapTarget: number }>;
  for (const k of kinds) {
    const list = expressions.filter((e) => e.kind === k);
    byKind[k] = {
      actual: list.length,
      approved: list.filter((e) => e.status === 'approved').length,
      roadmapTarget: ROADMAP_EXPRESSION_TARGETS[k],
    };
  }

  // Situations completeness check (first 12 must have all A1-B2)
  let fullMultiLevelCount = 0;
  let firstTwelveAllFull = situations.length >= 12;

  situations.forEach((s, index) => {
    const hasAll4 =
      Boolean(s.levels.A1) &&
      Boolean(s.levels.A2) &&
      Boolean(s.levels.B1) &&
      Boolean(s.levels.B2);
    if (hasAll4) fullMultiLevelCount++;
    if (index < 12 && !hasAll4) {
      firstTwelveAllFull = false;
      issues.push({
        scope: 'situations',
        id: s.slug,
        message: `First 12 situation "${s.slug}" is missing one or more A1-B2 level blocks`,
      });
    }
    for (const lvl of s.availableLevels) {
      if (!s.levels[lvl]) {
        issues.push({
          scope: 'situations',
          id: s.slug,
          message: `Declares level ${lvl} in availableLevels without level content`,
        });
      }
    }
  });

  // Validate mistakes
  const mistakes: MistakeEntry[] = [];
  const rawMistakes = corpus.mistakes ?? [];
  for (let i = 0; i < rawMistakes.length; i++) {
    const parsed = MistakeEntrySchema.safeParse(rawMistakes[i]);
    if (!parsed.success) {
      issues.push({
        scope: 'mistakes',
        id: String((rawMistakes[i] as { id?: string })?.id ?? i),
        message: parsed.error.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; '),
      });
    } else {
      mistakes.push(parsed.data);
    }
  }

  const byTopic = {} as Record<VocabTopicId, { total: number; b1b2Count: number }>;
  for (const tid of VOCAB_TOPIC_IDS) {
    byTopic[tid] = { total: 0, b1b2Count: 0 };
  }
  for (const v of vocabulary) {
    const isB1B2 = v.cefr === 'B1' || v.cefr === 'B2';
    for (const tid of v.topics) {
      const bucket = byTopic[tid as VocabTopicId];
      if (bucket) {
        bucket.total += 1;
        if (isB1B2) bucket.b1b2Count += 1;
      }
    }
  }

  const byCategory: Record<MistakeCategory, number> = {
    literal_translation: 0,
    prepositions: 0,
    articles: 0,
    verbs_collocations: 0,
    tenses_grammar: 0,
    speaking_naturalness: 0,
  };
  for (const m of mistakes) {
    byCategory[m.category] += 1;
  }

  const b1b2Count = (byLevel.B1?.approved ?? 0) + (byLevel.B2?.approved ?? 0);

  const report: ContentProgressReport = {
    isValid: issues.length === 0,
    issues,
    vocabulary: {
      total: vocabulary.length,
      approved: vocabulary.filter((v) => v.status === 'approved').length,
      reviewed: vocabulary.filter((v) => v.status === 'reviewed').length,
      draft: vocabulary.filter((v) => v.status === 'draft').length,
      b1b2Count,
      byLevel,
      byTopic,
      duplicateLemmas,
      inflectionCollisions,
      completenessPercent: vocabulary.length ? Math.round((completeFields / vocabulary.length) * 100) : 0,
      missingAudioCount,
    },
    expressions: {
      total: expressions.length,
      approved: expressions.filter((e) => e.status === 'approved').length,
      byKind,
    },
    sentences: {
      total: sentences.length,
      approved: sentences.filter((s) => s.status === 'approved').length,
      rescuePhrases: sentences.filter((s) => s.isRescuePhrase).length,
    },
    situations: {
      total: situations.length,
      approved: situations.filter((s) => s.status === 'approved').length,
      fullMultiLevelCount,
      firstTwelveAllFull,
    },
    mistakes: {
      total: mistakes.length,
      approved: mistakes.filter((m) => m.status === 'approved').length,
      byCategory,
    },
  };

  return { report, vocabulary, expressions, sentences, situations, mistakes };
}

export const UnusedZGuard = z;
