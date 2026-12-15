import vocabA1 from './packs/vocabulary/a1.json';
import vocabA2 from './packs/vocabulary/a2.json';
import vocabB1 from './packs/vocabulary/b1.json';
import vocabB2 from './packs/vocabulary/b2.json';
import { PACK_HOME_FOOD_SOCIAL } from './packs/vocabulary/topics/home-food-social';
import { PACK_LIFESTYLE_HEALTH_MONEY } from './packs/vocabulary/topics/lifestyle-health-money';
import { PACK_TRAVEL_CITY_STUDY } from './packs/vocabulary/topics/travel-city-study';
import { PACK_WORK_INTERVIEWS_MINDSET } from './packs/vocabulary/topics/work-interviews-mindset';
import { PACK_TECH_NETWORK_CYBER } from './packs/vocabulary/topics/tech-network-cyber';
import { PACK_FLUENCY_EVERYDAY } from './packs/vocabulary/topics/pack-fluency-everyday';
import { PACK_FLUENCY_WORLD_TECH } from './packs/vocabulary/topics/pack-fluency-world-tech';
import { PACK_REAL_LIFE_B1_B2 } from './packs/vocabulary/topics/pack-real-life-b1-b2';

import phrasalVerbs from './packs/expressions/phrasal-verbs.json';
import collocations from './packs/expressions/collocations.json';
import idioms from './packs/expressions/idioms.json';
import chunks from './packs/expressions/chunks.json';
import { EXPRESSIONS_B1_B2_EXPANSION } from './packs/expressions/b1-b2-expansion';

import starterSentences from './packs/sentences/starter.json';
import fullEverydayWork from './packs/situations/full-everyday-work.json';
import fullInterviewsTechTravel from './packs/situations/full-interviews-tech-travel.json';
import extraDailyWork from './packs/situations/extra-daily-work.json';
import extraTechAdvanced from './packs/situations/extra-tech-advanced.json';
import { EGYPTIAN_MISTAKES_PACK } from './packs/mistakes/egyptian-mistakes';

import { validateContentCorpus, type ContentProgressReport } from './quality';
import { VOCAB_TOPICS, type VocabTopicId, type VocabTopicMeta } from './schema/topics';
import type { VocabularyEntry } from './schema/vocabulary.schema';
import type { ExpressionEntry } from './schema/expressions.schema';
import type { SentenceEntry } from './schema/sentence.schema';
import type { SituationEntry } from './schema/situation.schema';
import type { MistakeCategory, MistakeEntry } from './schema/mistake.schema';

const validated = validateContentCorpus({
  vocabulary: [
    ...vocabA1,
    ...vocabA2,
    ...vocabB1,
    ...vocabB2,
    ...PACK_HOME_FOOD_SOCIAL,
    ...PACK_LIFESTYLE_HEALTH_MONEY,
    ...PACK_TRAVEL_CITY_STUDY,
    ...PACK_WORK_INTERVIEWS_MINDSET,
    ...PACK_TECH_NETWORK_CYBER,
    ...PACK_FLUENCY_EVERYDAY,
    ...PACK_FLUENCY_WORLD_TECH,
    ...PACK_REAL_LIFE_B1_B2,
  ],
  expressions: [
    ...phrasalVerbs,
    ...collocations,
    ...idioms,
    ...chunks,
    ...EXPRESSIONS_B1_B2_EXPANSION,
  ],
  sentences: starterSentences,
  situations: [
    ...fullEverydayWork,
    ...fullInterviewsTechTravel,
    ...extraDailyWork,
    ...extraTechAdvanced,
  ],
  mistakes: EGYPTIAN_MISTAKES_PACK,
});

export const CONTENT_REPORT: ContentProgressReport = validated.report;
export const ALL_VOCABULARY: VocabularyEntry[] = validated.vocabulary;
export const ALL_EXPRESSIONS: ExpressionEntry[] = validated.expressions;
export const ALL_SENTENCES: SentenceEntry[] = validated.sentences;
export const ALL_SITUATIONS: SituationEntry[] = validated.situations;
export const ALL_MISTAKES: MistakeEntry[] = validated.mistakes;
export { VOCAB_TOPICS };

const VOCAB_BY_LEMMA = new Map<string, VocabularyEntry>(
  ALL_VOCABULARY.map((v) => [v.lemma.toLowerCase(), v])
);

const SITUATION_BY_SLUG = new Map<string, SituationEntry>(
  ALL_SITUATIONS.map((s) => [s.slug, s])
);

const SENTENCE_BY_ID = new Map<string, SentenceEntry>(
  ALL_SENTENCES.map((s) => [s.id, s])
);

export function getVocabByLemma(lemma: string): VocabularyEntry | undefined {
  return VOCAB_BY_LEMMA.get(lemma.toLowerCase());
}

export function getVocabByTopic(topicId: VocabTopicId): VocabularyEntry[] {
  return ALL_VOCABULARY.filter((v) => v.topics.includes(topicId));
}

export interface TopicStatItem {
  topic: VocabTopicMeta;
  total: number;
  b1b2Count: number;
  previewWords: string[];
}

export function getTopicStats(): TopicStatItem[] {
  return VOCAB_TOPICS.map((topic) => {
    const words = getVocabByTopic(topic.id);
    const b1b2 = words.filter((w) => w.cefr === 'B1' || w.cefr === 'B2');
    const previewWords = (b1b2.length >= 4 ? b1b2 : words).slice(0, 4).map((w) => w.headword);
    return {
      topic,
      total: words.length,
      b1b2Count: b1b2.length,
      previewWords,
    };
  });
}

export function getSituationBySlug(slug: string): SituationEntry | undefined {
  return SITUATION_BY_SLUG.get(slug);
}

export function getSentenceById(id: string): SentenceEntry | undefined {
  return SENTENCE_BY_ID.get(id);
}

export function getRescuePhrases(): SentenceEntry[] {
  return ALL_SENTENCES.filter((s) => s.isRescuePhrase);
}

export function getMistakesByCategory(category?: MistakeCategory): MistakeEntry[] {
  if (!category) return ALL_MISTAKES;
  return ALL_MISTAKES.filter((m) => m.category === category);
}

export function getWordOfTheDay(): VocabularyEntry {
  const dayIndex = Math.floor(Date.now() / 86_400_000) % Math.max(1, ALL_VOCABULARY.length);
  return ALL_VOCABULARY[dayIndex] ?? ALL_VOCABULARY[0];
}
