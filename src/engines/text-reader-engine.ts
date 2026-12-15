import type { VocabularyEntry } from '@/content/schema/vocabulary.schema';

export interface TextToken {
  raw: string;
  word: string;
  isWord: boolean;
  resolvedLemma?: string;
}

export interface ParsedSentence {
  id: string;
  text: string;
  tokens: TextToken[];
}

export function splitIntoSentences(rawText: string): string[] {
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const parts = cleaned.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g);
  if (!parts) return [cleaned];
  return parts.map((s) => s.trim()).filter(Boolean);
}

function buildInflectionIndex(vocabulary: VocabularyEntry[]): Map<string, VocabularyEntry> {
  const map = new Map<string, VocabularyEntry>();
  for (const entry of vocabulary) {
    map.set(entry.lemma.toLowerCase(), entry);
    map.set(entry.headword.toLowerCase(), entry);
    for (const inf of entry.inflections) {
      const k = inf.toLowerCase().trim();
      if (k && !map.has(k)) {
        map.set(k, entry);
      }
    }
  }
  return map;
}

export function resolveWordToEntry(
  rawWord: string,
  vocabulary: VocabularyEntry[],
  precomputedMap?: Map<string, VocabularyEntry>
): VocabularyEntry | undefined {
  const index = precomputedMap ?? buildInflectionIndex(vocabulary);
  const clean = rawWord.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '');
  if (!clean) return undefined;

  const direct = index.get(clean);
  if (direct) return direct;

  // Common suffix fallback normalization
  const candidates: string[] = [];
  if (clean.endsWith('ies') && clean.length > 4) candidates.push(clean.slice(0, -3) + 'y');
  if (clean.endsWith('es') && clean.length > 3) candidates.push(clean.slice(0, -2));
  if (clean.endsWith('s') && clean.length > 2) candidates.push(clean.slice(0, -1));
  if (clean.endsWith('ied') && clean.length > 4) candidates.push(clean.slice(0, -3) + 'y');
  if (clean.endsWith('ed') && clean.length > 3) {
    candidates.push(clean.slice(0, -2), clean.slice(0, -1));
  }
  if (clean.endsWith('ing') && clean.length > 4) {
    const stem = clean.slice(0, -3);
    candidates.push(stem, stem + 'e');
  }
  if (clean.endsWith('ly') && clean.length > 4) {
    candidates.push(clean.slice(0, -2));
  }

  for (const cand of candidates) {
    const hit = index.get(cand);
    if (hit) return hit;
  }

  return undefined;
}

export function tokenizeInteractiveText(
  rawText: string,
  vocabulary: VocabularyEntry[]
): ParsedSentence[] {
  const sentences = splitIntoSentences(rawText);
  const index = buildInflectionIndex(vocabulary);

  return sentences.map((sentenceText, sIdx) => {
    const rawParts = sentenceText.split(/(\s+)/);
    const tokens: TextToken[] = rawParts.map((part) => {
      const cleanWord = part.replace(/^[^a-zA-Z'-]+|[^a-zA-Z'-]+$/g, '');
      const isWord = /[a-zA-Z]{1,}/.test(cleanWord);
      if (!isWord) {
        return { raw: part, word: '', isWord: false };
      }
      const match = resolveWordToEntry(cleanWord, vocabulary, index);
      return {
        raw: part,
        word: cleanWord,
        isWord: true,
        resolvedLemma: match?.lemma,
      };
    });

    return {
      id: `sent_${sIdx + 1}`,
      text: sentenceText,
      tokens,
    };
  });
}
