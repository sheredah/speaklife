import type { AccentCode, CefrLevel, ThemeMode } from '@/content/schema/types';
import { calculateNextSrsState, type SrsRating } from '@/engines/srs-engine';
import {
  DEFAULT_PROFILE,
  getDb,
  type ActivityLogRecord,
  type SavedLibraryItem,
  type SituationProgressRecord,
  type UserProfileRecord,
  type WeaknessRecord,
} from './db';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export async function getOrCreateProfile(): Promise<UserProfileRecord> {
  if (typeof window === 'undefined') return DEFAULT_PROFILE;
  const db = getDb();
  const existing = await db.profile.get('me');
  if (existing) return existing;
  await db.profile.put(DEFAULT_PROFILE);
  return DEFAULT_PROFILE;
}

export async function updateProfile(
  patch: Partial<Omit<UserProfileRecord, 'id'>>
): Promise<UserProfileRecord> {
  const current = await getOrCreateProfile();
  const updated: UserProfileRecord = { ...current, ...patch, id: 'me' };
  await getDb().profile.put(updated);
  return updated;
}

export async function setProfileTheme(theme: ThemeMode): Promise<void> {
  if (typeof window === 'undefined') return;
  await updateProfile({ theme });
}

export async function setProfileAccent(accent: AccentCode): Promise<void> {
  if (typeof window === 'undefined') return;
  await updateProfile({ accent });
}

export async function recordActivityAndXp(params: {
  kind: ActivityLogRecord['kind'];
  minutes: number;
  xp: number;
  details?: string;
}): Promise<UserProfileRecord> {
  const db = getDb();
  const today = todayIso();
  const profile = await getOrCreateProfile();

  let streakDays = profile.streakDays;
  if (profile.lastActiveDate === today) {
    streakDays = Math.max(1, streakDays);
  } else if (profile.lastActiveDate === yesterdayIso()) {
    streakDays = streakDays + 1;
  } else {
    streakDays = Math.max(1, streakDays);
  }

  const entry: ActivityLogRecord = {
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    date: today,
    kind: params.kind,
    minutes: params.minutes,
    xp: params.xp,
    details: params.details,
  };

  await db.activityLog.put(entry);
  return updateProfile({
    xp: profile.xp + params.xp,
    streakDays,
    lastActiveDate: today,
  });
}

export async function getTodayActivity(): Promise<ActivityLogRecord[]> {
  if (typeof window === 'undefined') return [];
  const today = todayIso();
  return getDb().activityLog.where('date').equals(today).toArray();
}

export interface SaveToLibraryInput {
  id?: string;
  type: SavedLibraryItem['type'];
  refId?: string;
  textEn: string;
  textAr: string;
  cefr?: CefrLevel;
  ipa?: string;
  contextSentenceEn: string;
  contextSentenceAr?: string;
  sourceType: SavedLibraryItem['sourceType'];
  sourceTitle: string;
  sourceUrl: string;
  userSentenceEn?: string;
  notes?: string;
  tags?: string[];
}

export async function saveItemToLibrary(
  input: SaveToLibraryInput
): Promise<SavedLibraryItem> {
  const db = getDb();
  const normalizedKey = input.textEn.trim().toLowerCase();
  const existingByRef = input.refId
    ? await db.savedItems.where('refId').equals(input.refId).first()
    : undefined;
  const existingByText =
    existingByRef ??
    (await db.savedItems
      .filter((item) => item.textEn.trim().toLowerCase() === normalizedKey)
      .first());

  const now = new Date().toISOString();
  if (existingByText) {
    const merged: SavedLibraryItem = {
      ...existingByText,
      textAr: input.textAr || existingByText.textAr,
      contextSentenceEn: input.contextSentenceEn || existingByText.contextSentenceEn,
      contextSentenceAr: input.contextSentenceAr ?? existingByText.contextSentenceAr,
      userSentenceEn: input.userSentenceEn ?? existingByText.userSentenceEn,
      notes: input.notes ?? existingByText.notes,
      tags: Array.from(new Set([...existingByText.tags, ...(input.tags ?? [])])),
    };
    await db.savedItems.put(merged);
    return merged;
  }

  const item: SavedLibraryItem = {
    id: input.id ?? `lib_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    type: input.type,
    refId: input.refId,
    textEn: input.textEn.trim(),
    textAr: input.textAr.trim(),
    cefr: input.cefr,
    ipa: input.ipa,
    contextSentenceEn: input.contextSentenceEn.trim(),
    contextSentenceAr: input.contextSentenceAr,
    sourceType: input.sourceType,
    sourceTitle: input.sourceTitle,
    sourceUrl: input.sourceUrl,
    userSentenceEn: input.userSentenceEn,
    notes: input.notes,
    tags: input.tags ?? [],
    mastery: 'new',
    easeFactor: 2.5,
    intervalDays: 1,
    nextReviewAt: now,
    createdAt: now,
  };

  await db.savedItems.put(item);
  return item;
}

export async function listSavedItems(): Promise<SavedLibraryItem[]> {
  if (typeof window === 'undefined') return [];
  return getDb().savedItems.orderBy('createdAt').reverse().toArray();
}

export async function updateSavedItem(
  id: string,
  patch: Partial<SavedLibraryItem>
): Promise<void> {
  await getDb().savedItems.update(id, patch);
}

export async function removeSavedItem(id: string): Promise<void> {
  await getDb().savedItems.delete(id);
}

export async function getSituationProgress(
  slug: string
): Promise<SituationProgressRecord | undefined> {
  if (typeof window === 'undefined') return undefined;
  return getDb().situationProgress.get(slug);
}

export async function listAllSituationProgress(): Promise<SituationProgressRecord[]> {
  if (typeof window === 'undefined') return [];
  return getDb().situationProgress.orderBy('lastVisitedAt').reverse().toArray();
}

export async function saveSituationProgress(
  slug: string,
  patch: Partial<Omit<SituationProgressRecord, 'slug'>>
): Promise<SituationProgressRecord> {
  const db = getDb();
  const current = await db.situationProgress.get(slug);
  const next: SituationProgressRecord = {
    slug,
    activeLevel: patch.activeLevel ?? current?.activeLevel ?? 'A2',
    completedStages: Array.from(
      new Set([...(current?.completedStages ?? []), ...(patch.completedStages ?? [])])
    ),
    roleplayCompleted: patch.roleplayCompleted ?? current?.roleplayCompleted ?? false,
    quizBestScore: Math.max(patch.quizBestScore ?? 0, current?.quizBestScore ?? 0),
    completedLevels: Array.from(
      new Set([...(current?.completedLevels ?? []), ...(patch.completedLevels ?? [])])
    ),
    lastVisitedAt: new Date().toISOString(),
  };
  await db.situationProgress.put(next);
  return next;
}

export async function recordWeakness(params: {
  category: WeaknessRecord['category'];
  refId: string;
  labelEn: string;
  labelAr: string;
}): Promise<WeaknessRecord> {
  const db = getDb();
  const id = `${params.category}:${params.refId}`;
  const existing = await db.weaknesses.get(id);
  const next: WeaknessRecord = {
    id,
    category: params.category,
    refId: params.refId,
    labelEn: params.labelEn,
    labelAr: params.labelAr,
    wrongCount: (existing?.wrongCount ?? 0) + 1,
    lastWrongAt: new Date().toISOString(),
    resolved: false,
  };
  await db.weaknesses.put(next);
  return next;
}

export async function listWeaknesses(onlyUnresolved = true): Promise<WeaknessRecord[]> {
  if (typeof window === 'undefined') return [];
  const all = await getDb().weaknesses.toArray();
  const filtered = onlyUnresolved ? all.filter((w) => !w.resolved) : all;
  return filtered.sort((a, b) => b.wrongCount - a.wrongCount);
}

export async function resolveWeakness(id: string): Promise<void> {
  await getDb().weaknesses.update(id, { resolved: true });
}

export async function submitSrsReview(
  id: string,
  rating: SrsRating
): Promise<SavedLibraryItem | undefined> {
  const db = getDb();
  const existing = await db.savedItems.get(id);
  if (!existing) return undefined;

  const nextSrs = calculateNextSrsState(existing, rating, new Date());
  const updated: SavedLibraryItem = {
    ...existing,
    ...nextSrs,
  };
  await db.savedItems.put(updated);

  if (rating === 'good' || rating === 'easy') {
    if (existing.refId) {
      await db.weaknesses
        .filter((w) => w.refId === existing.refId && !w.resolved)
        .modify({ resolved: true });
    }
  }
  return updated;
}

export async function exportFullBackupJson(): Promise<string> {
  const db = getDb();
  const [profile, savedItems, situationProgress, weaknesses, activityLog] = await Promise.all([
    getOrCreateProfile(),
    db.savedItems.toArray(),
    db.situationProgress.toArray(),
    db.weaknesses.toArray(),
    db.activityLog.toArray(),
  ]);

  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      profile,
      savedItems,
      situationProgress,
      weaknesses,
      activityLog,
    },
    null,
    2
  );
}

export async function importFullBackupJson(rawJson: string): Promise<{ importedItems: number }> {
  const data = JSON.parse(rawJson) as {
    profile?: UserProfileRecord;
    savedItems?: SavedLibraryItem[];
    situationProgress?: SituationProgressRecord[];
    weaknesses?: WeaknessRecord[];
    activityLog?: ActivityLogRecord[];
  };
  const db = getDb();
  if (data.profile && data.profile.id === 'me') {
    await db.profile.put(data.profile);
  }
  if (Array.isArray(data.savedItems)) {
    await db.savedItems.bulkPut(data.savedItems);
  }
  if (Array.isArray(data.situationProgress)) {
    await db.situationProgress.bulkPut(data.situationProgress);
  }
  if (Array.isArray(data.weaknesses)) {
    await db.weaknesses.bulkPut(data.weaknesses);
  }
  if (Array.isArray(data.activityLog)) {
    await db.activityLog.bulkPut(data.activityLog);
  }
  return { importedItems: Array.isArray(data.savedItems) ? data.savedItems.length : 0 };
}
