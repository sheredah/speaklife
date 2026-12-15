import { beforeEach, describe, expect, it } from 'vitest';
import { resetDbInstanceForTests } from '@/storage/db';
import {
  getOrCreateProfile,
  listSavedItems,
  listWeaknesses,
  recordActivityAndXp,
  recordWeakness,
  removeSavedItem,
  saveItemToLibrary,
  saveSituationProgress,
  getSituationProgress,
  updateProfile,
  updateSavedItem,
} from '@/storage/repositories';
import {
  exportLibraryToAnkiTxt,
  exportLibraryToCsv,
  exportLibraryToJson,
} from '@/engines/export-engine';

describe('library-persistence & repositories', () => {
  beforeEach(() => {
    resetDbInstanceForTests(`SpeakLifeTest_${Math.random().toString(36).slice(2, 9)}`);
  });

  it('creates default profile, updates onboarding settings, and logs XP', async () => {
    const initial = await getOrCreateProfile();
    expect(initial.level).toBe('A2');
    expect(initial.theme).toBe('light');

    const updated = await updateProfile({
      level: 'B1',
      goals: ['it_support', 'networking'],
      dailyMinutes: 15,
      theme: 'comfort',
      onboardingCompleted: true,
    });
    expect(updated.level).toBe('B1');
    expect(updated.theme).toBe('comfort');

    const afterXp = await recordActivityAndXp({
      kind: 'situation',
      minutes: 5,
      xp: 35,
      details: 'talking-to-manager-about-problem',
    });
    expect(afterXp.xp).toBe(35);
    expect(afterXp.streakDays).toBeGreaterThanOrEqual(1);
  });

  it('saves reader word with original context, deduplicates on re-save, updates mastery, and exports cleanly', async () => {
    const saved = await saveItemToLibrary({
      type: 'word',
      refId: 'vocab-reliable',
      textEn: 'reliable',
      textAr: 'موثوق / يمكن الاعتماد عليه',
      cefr: 'B1',
      ipa: '/rɪˈlaɪ.ə.bəl/',
      contextSentenceEn: 'We need a reliable internet connection during the call.',
      sourceType: 'reader',
      sourceTitle: 'القارئ التفاعلي',
      sourceUrl: '/reader',
      tags: ['reader', 'networking'],
    });

    // Re-save same refId with a user note/sentence -> merges instead of duplicating
    await saveItemToLibrary({
      type: 'word',
      refId: 'vocab-reliable',
      textEn: 'reliable',
      textAr: 'موثوق / يمكن الاعتماد عليه',
      contextSentenceEn: 'We need a reliable internet connection during the call.',
      userSentenceEn: 'Our backup fiber line is very reliable.',
      sourceType: 'reader',
      sourceTitle: 'القارئ التفاعلي',
      sourceUrl: '/reader',
      tags: ['work'],
    });

    const items = await listSavedItems();
    expect(items).toHaveLength(1);
    expect(items[0].contextSentenceEn).toBe(
      'We need a reliable internet connection during the call.'
    );
    expect(items[0].userSentenceEn).toBe('Our backup fiber line is very reliable.');
    expect(items[0].tags).toEqual(expect.arrayContaining(['reader', 'networking', 'work']));

    await updateSavedItem(saved.id, { mastery: 'mastered' });
    const afterUpdate = await listSavedItems();
    expect(afterUpdate[0].mastery).toBe('mastered');

    // Exports preserve original context sentence
    const anki = exportLibraryToAnkiTxt(afterUpdate);
    expect(anki).toContain('reliable [/rɪˈlaɪ.ə.bəl/]');
    expect(anki).toContain('Context: We need a reliable internet connection during the call.');

    const csv = exportLibraryToCsv(afterUpdate);
    expect(csv).toContain('"We need a reliable internet connection during the call."');

    const json = JSON.parse(exportLibraryToJson(afterUpdate));
    expect(json[0].contextSentenceEn).toBe(
      'We need a reliable internet connection during the call.'
    );

    await removeSavedItem(saved.id);
    expect(await listSavedItems()).toHaveLength(0);
  });

  it('persists situation progress across levels and increments weakness counts', async () => {
    await saveSituationProgress('talking-to-manager-about-problem', {
      activeLevel: 'B1',
      completedStages: ['overview', 'roleplay'],
      roleplayCompleted: true,
      quizBestScore: 100,
      completedLevels: ['B1'],
    });
    const loaded = await getSituationProgress('talking-to-manager-about-problem');
    expect(loaded?.activeLevel).toBe('B1');
    expect(loaded?.completedLevels).toContain('B1');
    expect(loaded?.quizBestScore).toBe(100);

    await recordWeakness({
      category: 'situation',
      refId: 'talking-to-manager-about-problem',
      labelEn: 'Talking to Your Manager',
      labelAr: 'التحدث مع المدير عن مشكلة',
    });
    await recordWeakness({
      category: 'situation',
      refId: 'talking-to-manager-about-problem',
      labelEn: 'Talking to Your Manager',
      labelAr: 'التحدث مع المدير عن مشكلة',
    });

    const weaknesses = await listWeaknesses();
    expect(weaknesses[0].wrongCount).toBe(2);
  });
});
