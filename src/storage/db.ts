import Dexie, { type Table } from 'dexie';
import type { AccentCode, CefrLevel, DailyMinutes, LearningGoal, ThemeMode } from '@/content/schema/types';

export interface UserProfileRecord {
  id: 'me';
  displayName?: string;
  level: CefrLevel;
  goals: LearningGoal[];
  dailyMinutes: DailyMinutes;
  accent: AccentCode;
  theme: ThemeMode;
  onboardingCompleted: boolean;
  placementScore?: number;
  streakDays: number;
  lastActiveDate?: string;
  xp: number;
}

export interface SavedLibraryItem {
  id: string;
  type: 'word' | 'sentence' | 'expression' | 'phrase';
  refId?: string;
  textEn: string;
  textAr: string;
  cefr?: CefrLevel;
  ipa?: string;
  contextSentenceEn: string;
  contextSentenceAr?: string;
  sourceType: 'vocabulary' | 'situation' | 'reader' | 'sentences' | 'custom';
  sourceTitle: string;
  sourceUrl: string;
  userSentenceEn?: string;
  notes?: string;
  tags: string[];
  mastery: 'new' | 'learning' | 'mastered';
  easeFactor: number;
  intervalDays: number;
  repetitions?: number;
  lapses?: number;
  lastReviewedAt?: string;
  nextReviewAt: string;
  createdAt: string;
}

export interface SituationProgressRecord {
  slug: string;
  activeLevel: CefrLevel;
  completedStages: string[];
  roleplayCompleted: boolean;
  quizBestScore: number;
  completedLevels: CefrLevel[];
  lastVisitedAt: string;
}

export interface WeaknessRecord {
  id: string;
  category: 'vocabulary' | 'grammar' | 'situation' | 'phrase';
  refId: string;
  labelEn: string;
  labelAr: string;
  wrongCount: number;
  lastWrongAt: string;
  resolved: boolean;
}

export interface ActivityLogRecord {
  id: string;
  date: string;
  kind:
    | 'vocab'
    | 'situation'
    | 'challenge_60s'
    | 'bedtime_review'
    | 'reader'
    | 'review'
    | 'simulator'
    | 'mistakes'
    | 'shadowing';
  minutes: number;
  xp: number;
  details?: string;
}

export class SpeakLifeDB extends Dexie {
  profile!: Table<UserProfileRecord, 'me'>;
  savedItems!: Table<SavedLibraryItem, string>;
  situationProgress!: Table<SituationProgressRecord, string>;
  weaknesses!: Table<WeaknessRecord, string>;
  activityLog!: Table<ActivityLogRecord, string>;

  constructor(name = 'SpeakLifeDB') {
    super(name);
    this.version(1).stores({
      profile: 'id',
      savedItems: 'id, type, refId, textEn, sourceType, mastery, nextReviewAt, createdAt',
      situationProgress: 'slug, lastVisitedAt',
      weaknesses: 'id, category, refId, resolved, wrongCount',
      activityLog: 'id, date, kind',
    });
  }
}

let dbInstance: SpeakLifeDB | null = null;

export function getDb(): SpeakLifeDB {
  if (!dbInstance) {
    dbInstance = new SpeakLifeDB();
  }
  return dbInstance;
}

export function resetDbInstanceForTests(customName?: string): SpeakLifeDB {
  if (dbInstance) {
    dbInstance.close();
  }
  dbInstance = new SpeakLifeDB(customName ?? `SpeakLifeTest_${Date.now()}_${Math.random()}`);
  return dbInstance;
}

export const DEFAULT_PROFILE: UserProfileRecord = {
  id: 'me',
  level: 'A2',
  goals: ['everyday', 'work'],
  dailyMinutes: 15,
  accent: 'en-US',
  theme: 'light',
  onboardingCompleted: false,
  streakDays: 0,
  xp: 0,
};
