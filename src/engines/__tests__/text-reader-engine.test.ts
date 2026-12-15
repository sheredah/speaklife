import { describe, expect, it } from 'vitest';
import {
  splitIntoSentences,
  resolveWordToEntry,
  tokenizeInteractiveText,
} from '@/engines/text-reader-engine';
import { ALL_VOCABULARY } from '@/content/registry';

describe('text-reader-engine', () => {
  it('splits pasted English text cleanly into trimmed sentences', () => {
    const text =
      'Our router had packet loss this morning! Can we troubleshoot it now? Yes, let us restart the switch.';
    const sentences = splitIntoSentences(text);
    expect(sentences).toEqual([
      'Our router had packet loss this morning!',
      'Can we troubleshoot it now?',
      'Yes, let us restart the switch.',
    ]);
  });

  it('resolves exact headwords and common inflections back to base lemma', () => {
    const reliable = resolveWordToEntry('Reliable', ALL_VOCABULARY);
    expect(reliable?.lemma).toBe('reliable');

    // Inflection / suffix normalization checks
    const troubleshootEntry =
      resolveWordToEntry('troubleshot', ALL_VOCABULARY) ??
      resolveWordToEntry('troubleshooting', ALL_VOCABULARY);
    expect(troubleshootEntry?.lemma).toBe('troubleshoot');

    const restarting = resolveWordToEntry('restarting', ALL_VOCABULARY);
    expect(restarting?.lemma).toBe('restart');

    const vulnerabilities = resolveWordToEntry('vulnerabilities', ALL_VOCABULARY);
    expect(vulnerabilities?.lemma).toBe('vulnerability');
  });

  it('tokenizes text into sentences with clickable word tokens and resolved lemmas', () => {
    const parsed = tokenizeInteractiveText(
      'We need a reliable connection before restarting the router.',
      ALL_VOCABULARY
    );
    expect(parsed).toHaveLength(1);
    const wordTokens = parsed[0].tokens.filter((t) => t.isWord);
    expect(wordTokens.length).toBeGreaterThanOrEqual(8);
    const reliableTok = wordTokens.find((t) => t.word.toLowerCase() === 'reliable');
    expect(reliableTok?.resolvedLemma).toBe('reliable');
    const restartingTok = wordTokens.find((t) => t.word.toLowerCase() === 'restarting');
    expect(restartingTok?.resolvedLemma).toBe('restart');
  });
});
