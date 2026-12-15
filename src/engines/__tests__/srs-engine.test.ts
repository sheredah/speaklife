import { describe, expect, it } from 'vitest';
import {
  buildReviewForecast,
  calculateNextSrsState,
  getDueItems,
  previewNextIntervalAr,
} from '@/engines/srs-engine';
import type { SavedLibraryItem } from '@/storage/db';

function makeItem(overrides: Partial<SavedLibraryItem> = {}): SavedLibraryItem {
  return {
    id: 'item_1',
    type: 'word',
    textEn: 'reliable',
    textAr: 'موثوق',
    contextSentenceEn: 'We need a reliable internet connection.',
    sourceType: 'vocabulary',
    sourceTitle: 'أكاديمية الكلمات',
    sourceUrl: '/vocabulary/reliable',
    tags: ['B1'],
    mastery: 'new',
    easeFactor: 2.5,
    intervalDays: 1,
    repetitions: 0,
    lapses: 0,
    nextReviewAt: new Date('2026-12-15T00:00:00.000Z').toISOString(),
    createdAt: new Date('2026-12-14T00:00:00.000Z').toISOString(),
    ...overrides,
  };
}

describe('srs-engine (SM-2)', () => {
  it('grows interval exponentially on consecutive good/easy ratings', () => {
    const now = new Date('2026-12-15T10:00:00.000Z');
    const step1 = calculateNextSrsState(makeItem(), 'good', now);
    expect(step1.intervalDays).toBe(1);
    expect(step1.repetitions).toBe(1);
    expect(step1.mastery).toBe('learning');

    const step2 = calculateNextSrsState(makeItem(step1), 'good', now);
    expect(step2.intervalDays).toBe(4);
    expect(step2.repetitions).toBe(2);

    const step3 = calculateNextSrsState(makeItem(step2), 'good', now);
    expect(step3.intervalDays).toBe(10);
    expect(step3.mastery).toBe('mastered');

    const easyStep = calculateNextSrsState(makeItem(), 'easy', now);
    expect(easyStep.intervalDays).toBe(4);
    expect(easyStep.easeFactor).toBeGreaterThan(2.5);
  });

  it('resets repetitions, lowers easeFactor, and increments lapses when rated again', () => {
    const now = new Date('2026-12-15T10:00:00.000Z');
    const lapsed = calculateNextSrsState(
      makeItem({ intervalDays: 12, repetitions: 4, lapses: 0, easeFactor: 2.5, mastery: 'mastered' }),
      'again',
      now
    );
    expect(lapsed.intervalDays).toBe(1);
    expect(lapsed.repetitions).toBe(0);
    expect(lapsed.lapses).toBe(1);
    expect(lapsed.easeFactor).toBe(2.3);
    expect(lapsed.mastery).toBe('learning');
  });

  it('returns due items sorted by highest lapses then earliest due date', () => {
    const now = new Date('2026-12-15T12:00:00.000Z');
    const items = [
      makeItem({ id: 'future', nextReviewAt: '2026-12-18T00:00:00.000Z' }),
      makeItem({ id: 'due_no_lapse', lapses: 0, nextReviewAt: '2026-12-15T08:00:00.000Z' }),
      makeItem({ id: 'due_high_lapse', lapses: 3, nextReviewAt: '2026-12-15T11:00:00.000Z' }),
    ];
    const due = getDueItems(items, now);
    expect(due.map((i) => i.id)).toEqual(['due_high_lapse', 'due_no_lapse']);
  });

  it('builds a clean 7-day forecast and Arabic interval previews', () => {
    const now = new Date('2026-12-15T10:00:00.000Z');
    const items = [
      makeItem({ id: 'a', nextReviewAt: '2026-12-15T09:00:00.000Z' }),
      makeItem({ id: 'b', nextReviewAt: '2026-12-16T15:00:00.000Z' }),
    ];
    const forecast = buildReviewForecast(items, now, 7);
    expect(forecast).toHaveLength(7);
    expect(forecast[0].count).toBe(1);
    expect(forecast[1].count).toBe(1);
    expect(previewNextIntervalAr(makeItem(), 'good', now)).toContain('بكرة');
  });
});
