import { describe, expect, it } from 'vitest';
import {
  ALL_EXPRESSIONS,
  ALL_MISTAKES,
  ALL_SENTENCES,
  ALL_SITUATIONS,
  ALL_VOCABULARY,
  CONTENT_REPORT,
  VOCAB_TOPICS,
} from '../registry';

describe('SpeakLife Phase 2 Corpus Quality & Integrity', () => {
  it('passes Zod schema validation across all packs with zero issues', () => {
    expect(CONTENT_REPORT.issues).toEqual([]);
    expect(CONTENT_REPORT.isValid).toBe(true);
  });

  it('contains >= 1,000 unique approved headwords heavily weighted to B1/B2 with zero collisions', () => {
    expect(ALL_VOCABULARY.length).toBeGreaterThanOrEqual(1000);
    expect(CONTENT_REPORT.vocabulary.approved).toBe(ALL_VOCABULARY.length);
    expect(CONTENT_REPORT.vocabulary.b1b2Count).toBeGreaterThanOrEqual(700);
    expect(CONTENT_REPORT.vocabulary.duplicateLemmas).toEqual([]);
    expect(CONTENT_REPORT.vocabulary.inflectionCollisions).toEqual([]);
    expect(CONTENT_REPORT.vocabulary.completenessPercent).toBe(100);
  });

  it('covers all 20 canonical real-life topics with >= 30 words each', () => {
    expect(VOCAB_TOPICS).toHaveLength(20);
    for (const topic of VOCAB_TOPICS) {
      const bucket = CONTENT_REPORT.vocabulary.byTopic[topic.id];
      expect(bucket, `Missing topic bucket for ${topic.id}`).toBeDefined();
      expect(bucket.total, `Topic ${topic.id} too small (${bucket.total})`).toBeGreaterThanOrEqual(30);
    }
  });

  it('contains >= 160 approved expressions across all 4 supporting libraries', () => {
    expect(ALL_EXPRESSIONS.length).toBeGreaterThanOrEqual(160);
    expect(CONTENT_REPORT.expressions.byKind.phrasal_verb.approved).toBeGreaterThanOrEqual(40);
    expect(CONTENT_REPORT.expressions.byKind.collocation.approved).toBeGreaterThanOrEqual(40);
    expect(CONTENT_REPORT.expressions.byKind.idiom.approved).toBeGreaterThanOrEqual(35);
    expect(CONTENT_REPORT.expressions.byKind.chunk.approved).toBeGreaterThanOrEqual(40);
  });

  it('contains >= 100 approved sentences including >= 15 rescue phrases', () => {
    expect(ALL_SENTENCES.length).toBeGreaterThanOrEqual(100);
    expect(CONTENT_REPORT.sentences.approved).toBe(ALL_SENTENCES.length);
    expect(CONTENT_REPORT.sentences.rescuePhrases).toBeGreaterThanOrEqual(15);
  });

  it('contains >= 25 situations and first 12 have full A1, A2, B1, and B2 levels', () => {
    expect(ALL_SITUATIONS.length).toBeGreaterThanOrEqual(25);
    expect(CONTENT_REPORT.situations.approved).toBe(ALL_SITUATIONS.length);
    expect(CONTENT_REPORT.situations.firstTwelveAllFull).toBe(true);
    expect(CONTENT_REPORT.situations.fullMultiLevelCount).toBeGreaterThanOrEqual(12);
  });

  it('contains >= 80 approved Egyptian Learners Mistakes across all 6 categories', () => {
    expect(ALL_MISTAKES.length).toBeGreaterThanOrEqual(80);
    expect(CONTENT_REPORT.mistakes.approved).toBe(ALL_MISTAKES.length);
    for (const count of Object.values(CONTENT_REPORT.mistakes.byCategory)) {
      expect(count).toBeGreaterThanOrEqual(10);
    }
  });
});
