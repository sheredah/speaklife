import { describe, expect, it } from 'vitest';
import { buildPersonalJourney, computeTrackProgress } from '@/engines/personal-journey';
import { ALL_SITUATIONS, ALL_VOCABULARY } from '@/content/registry';
import { DEFAULT_PROFILE } from '@/storage/db';
import type { DailyMinutes } from '@/content/schema/types';

describe('personal-journey', () => {
  it('allocates exact daily minutes across 5, 10, 15, and 30 min plans', () => {
    const targets: DailyMinutes[] = [5, 10, 15, 30];
    for (const dailyMinutes of targets) {
      const plan = buildPersonalJourney({
        profile: { ...DEFAULT_PROFILE, dailyMinutes },
        situations: ALL_SITUATIONS,
        vocabulary: ALL_VOCABULARY,
        situationsProgress: [],
        savedItems: [],
        weaknesses: [],
      });
      const total = plan.steps.reduce((acc, s) => acc + s.minutes, 0);
      expect(plan.totalMinutes).toBe(dailyMinutes);
      expect(total).toBe(dailyMinutes);
      expect(plan.steps).toHaveLength(3);
    }
  });

  it('prioritizes unresolved weaknesses in adaptiveRecommendation', () => {
    const plan = buildPersonalJourney({
      profile: { ...DEFAULT_PROFILE, level: 'B1', goals: ['work', 'it_support'] },
      situations: ALL_SITUATIONS,
      vocabulary: ALL_VOCABULARY,
      situationsProgress: [],
      savedItems: [],
      weaknesses: [
        {
          id: 'situation:talking-to-manager-about-problem',
          category: 'situation',
          refId: 'talking-to-manager-about-problem',
          labelEn: 'Talking to Your Manager',
          labelAr: 'التحدث مع المدير عن مشكلة',
          wrongCount: 3,
          lastWrongAt: new Date().toISOString(),
          resolved: false,
        },
      ],
    });

    expect(plan.adaptiveRecommendation.href).toBe(
      '/situations/talking-to-manager-about-problem'
    );
    expect(plan.adaptiveRecommendation.reasonAr).toContain('3');
  });

  it('recommends track-aligned situations and computes track completion accurately', () => {
    const slug = ALL_SITUATIONS[0].slug;
    const tracks = computeTrackProgress({
      situations: ALL_SITUATIONS,
      situationsProgress: [
        {
          slug,
          activeLevel: 'A2',
          completedStages: ['overview', 'roleplay', 'quiz'],
          roleplayCompleted: true,
          quizBestScore: 100,
          completedLevels: ['A2'],
          lastVisitedAt: new Date().toISOString(),
        },
      ],
      level: 'A2',
    });

    expect(tracks.length).toBe(7);
    const totalForFirstTrack = tracks.find((t) =>
      ALL_SITUATIONS[0].tracks.includes(t.goal)
    );
    expect(totalForFirstTrack?.completed).toBeGreaterThanOrEqual(1);
    expect(totalForFirstTrack?.total).toBeGreaterThanOrEqual(1);
  });
});
