import type { SavedLibraryItem } from '@/storage/db';

export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

const DAY_MS = 86_400_000;

export function formatIntervalAr(days: number): string {
  if (days <= 0) return 'اليوم';
  if (days === 1) return 'بكرة (يوم)';
  if (days === 2) return 'بعد يومين';
  if (days < 11) return `بعد ${days} أيام`;
  if (days < 30) return `بعد ${days} يوم`;
  const months = Math.round(days / 30);
  if (months === 1) return 'بعد شهر';
  return `بعد ${months} شهور`;
}

export function calculateNextSrsState(
  item: Pick<SavedLibraryItem, 'easeFactor' | 'intervalDays' | 'repetitions' | 'lapses' | 'mastery'>,
  rating: SrsRating,
  now = new Date()
): Pick<
  SavedLibraryItem,
  'easeFactor' | 'intervalDays' | 'repetitions' | 'lapses' | 'mastery' | 'lastReviewedAt' | 'nextReviewAt'
> {
  const prevEase = item.easeFactor || 2.5;
  const prevInterval = Math.max(1, item.intervalDays || 1);
  const prevReps = item.repetitions ?? (item.mastery === 'mastered' ? 3 : item.mastery === 'learning' ? 1 : 0);
  const prevLapses = item.lapses ?? 0;

  let nextEase = prevEase;
  let nextInterval = 1;
  let nextReps = prevReps;
  let nextLapses = prevLapses;
  let mastery: SavedLibraryItem['mastery'] = item.mastery;

  if (rating === 'again') {
    nextEase = Math.max(1.3, Number((prevEase - 0.2).toFixed(2)));
    nextInterval = 1;
    nextReps = 0;
    nextLapses = prevLapses + 1;
    mastery = 'learning';
  } else if (rating === 'hard') {
    nextEase = Math.max(1.3, Number((prevEase - 0.14).toFixed(2)));
    nextInterval = prevReps === 0 ? 1 : Math.max(2, Math.round(prevInterval * 1.2));
    nextReps = prevReps + 1;
    mastery = nextReps >= 4 && nextInterval >= 14 ? 'mastered' : 'learning';
  } else if (rating === 'good') {
    if (prevReps === 0) {
      nextInterval = 1;
    } else if (prevReps === 1) {
      nextInterval = 4;
    } else {
      nextInterval = Math.max(prevInterval + 1, Math.round(prevInterval * prevEase));
    }
    nextReps = prevReps + 1;
    mastery = nextReps >= 3 && nextInterval >= 10 ? 'mastered' : 'learning';
  } else {
    // easy
    nextEase = Math.min(3.0, Number((prevEase + 0.15).toFixed(2)));
    if (prevReps === 0) {
      nextInterval = 4;
    } else if (prevReps === 1) {
      nextInterval = 7;
    } else {
      nextInterval = Math.max(prevInterval + 2, Math.round(prevInterval * nextEase * 1.3));
    }
    nextReps = prevReps + 1;
    mastery = nextReps >= 2 || nextInterval >= 7 ? 'mastered' : 'learning';
  }

  const nextDate = new Date(now.getTime() + nextInterval * DAY_MS);

  return {
    easeFactor: nextEase,
    intervalDays: nextInterval,
    repetitions: nextReps,
    lapses: nextLapses,
    mastery,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextDate.toISOString(),
  };
}

export function previewNextIntervalAr(
  item: Pick<SavedLibraryItem, 'easeFactor' | 'intervalDays' | 'repetitions' | 'lapses' | 'mastery'>,
  rating: SrsRating,
  now = new Date()
): string {
  const next = calculateNextSrsState(item, rating, now);
  return formatIntervalAr(next.intervalDays);
}

export function getDueItems(items: SavedLibraryItem[], now = new Date()): SavedLibraryItem[] {
  const nowMs = now.getTime();
  return items
    .filter((item) => new Date(item.nextReviewAt).getTime() <= nowMs)
    .sort((a, b) => {
      // Prioritize items the user lapsed on most, then oldest due timestamp
      const lapseDiff = (b.lapses ?? 0) - (a.lapses ?? 0);
      if (lapseDiff !== 0) return lapseDiff;
      return new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime();
    });
}

export interface ReviewForecastDay {
  dateIso: string;
  labelAr: string;
  count: number;
}

export function buildReviewForecast(
  items: SavedLibraryItem[],
  now = new Date(),
  days = 7
): ReviewForecastDay[] {
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const labels = ['اليوم', 'بكرة', 'بعد يومين', 'اليوم 4', 'اليوم 5', 'اليوم 6', 'اليوم 7'];
  const result: ReviewForecastDay[] = [];

  for (let d = 0; d < days; d++) {
    const dayStart = startOfToday.getTime() + d * DAY_MS;
    const dayEnd = dayStart + DAY_MS;
    const count = items.filter((item) => {
      const dueMs = new Date(item.nextReviewAt).getTime();
      if (d === 0) return dueMs < dayEnd;
      return dueMs >= dayStart && dueMs < dayEnd;
    }).length;
    result.push({
      dateIso: new Date(dayStart).toISOString().slice(0, 10),
      labelAr: labels[d] ?? `+${d}d`,
      count,
    });
  }

  return result;
}
