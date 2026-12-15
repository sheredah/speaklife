import type { SentenceEntry } from '@/content/schema/sentence.schema';
import type { SituationEntry } from '@/content/schema/situation.schema';
import type { VocabularyEntry } from '@/content/schema/vocabulary.schema';

export function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[\u064B-\u065F\u0670]/g, '') // Arabic diacritics
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ');
}

export interface IntentSearchResults {
  sentences: SentenceEntry[];
  situations: SituationEntry[];
  vocabulary: VocabularyEntry[];
}

function scoreFieldMatch(queryTokens: string[], targetText: string, weight: number): number {
  const norm = normalizeSearchText(targetText);
  if (!norm) return 0;
  let score = 0;
  for (const token of queryTokens) {
    if (norm.includes(token)) {
      score += weight;
    }
  }
  return score;
}

export function searchIntentOffline(params: {
  query: string;
  sentences: SentenceEntry[];
  situations: SituationEntry[];
  vocabulary: VocabularyEntry[];
}): IntentSearchResults {
  const normQuery = normalizeSearchText(params.query);
  if (!normQuery) {
    return {
      sentences: params.sentences.slice(0, 6),
      situations: params.situations.slice(0, 4),
      vocabulary: [],
    };
  }

  const tokens = normQuery.split(' ').filter((t) => t.length >= 2);
  const effectiveTokens = tokens.length ? tokens : [normQuery];

  const scoredSentences = params.sentences
    .map((s) => {
      let score = 0;
      for (const intent of s.intentAr) {
        const nIntent = normalizeSearchText(intent);
        if (nIntent === normQuery) score += 20;
        else if (nIntent.includes(normQuery)) score += 12;
        score += scoreFieldMatch(effectiveTokens, intent, 4);
      }
      for (const intent of s.intentEn) {
        score += scoreFieldMatch(effectiveTokens, intent, 4);
      }
      score += scoreFieldMatch(effectiveTokens, s.natural, 3);
      score += scoreFieldMatch(effectiveTokens, s.arabicMeaning, 3);
      score += scoreFieldMatch(effectiveTokens, s.category, 2);
      return { item: s, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  const scoredSituations = params.situations
    .map((sit) => {
      let score = 0;
      score += scoreFieldMatch(effectiveTokens, sit.titleAr, 5);
      score += scoreFieldMatch(effectiveTokens, sit.titleEn, 5);
      score += scoreFieldMatch(effectiveTokens, sit.overviewAr, 3);
      return { item: sit, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  const scoredVocab = params.vocabulary
    .map((v) => {
      let score = 0;
      if (v.lemma === normQuery) score += 20;
      score += scoreFieldMatch(effectiveTokens, v.headword, 6);
      score += scoreFieldMatch(effectiveTokens, v.arabicEgyptian, 5);
      score += scoreFieldMatch(effectiveTokens, v.example.en, 2);
      score += scoreFieldMatch(effectiveTokens, v.example.ar, 2);
      return { item: v, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  return {
    sentences: scoredSentences.slice(0, 12),
    situations: scoredSituations.slice(0, 6),
    vocabulary: scoredVocab.slice(0, 8),
  };
}
