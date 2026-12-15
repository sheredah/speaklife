import { describe, expect, it } from 'vitest';
import {
  PLACEMENT_QUESTIONS,
  evaluatePlacementTest,
  getSuggestedTracksForLevel,
} from '@/engines/placement-engine';

describe('placement-engine', () => {
  it('places user at A1 when all or almost all answers are wrong', () => {
    const wrongAnswers: Record<string, number> = {};
    for (const q of PLACEMENT_QUESTIONS) {
      wrongAnswers[q.id] = (q.correctIndex + 1) % q.options.length;
    }
    const result = evaluatePlacementTest(wrongAnswers);
    expect(result.level).toBe('A1');
    expect(result.totalScore).toBe(0);
    expect(result.maxScore).toBe(PLACEMENT_QUESTIONS.length);
  });

  it('places user at A2 when A1 and basic A2 questions are answered correctly', () => {
    const answers: Record<string, number> = {
      pq_a1_1: 1,
      pq_a1_2: 1,
      pq_a1_3: 1,
      pq_a2_1: 1,
      pq_a2_2: 1,
    };
    const result = evaluatePlacementTest(answers);
    expect(result.level).toBe('A2');
    expect(result.totalScore).toBe(5);
    expect(result.perLevel.A2.correct).toBe(2);
  });

  it('places user at B1 when A1+A2+B1 threshold is met', () => {
    const answers: Record<string, number> = {
      pq_a1_1: 1,
      pq_a1_2: 1,
      pq_a1_3: 1,
      pq_a2_1: 1,
      pq_a2_2: 1,
      pq_a2_3: 0,
      pq_b1_1: 1,
      pq_b1_2: 1,
    };
    const result = evaluatePlacementTest(answers);
    expect(result.level).toBe('B1');
    expect(result.totalScore).toBe(8);
  });

  it('places user at B2 when >= 10 correct including >= 2 B2 answers', () => {
    const allCorrect: Record<string, number> = {};
    for (const q of PLACEMENT_QUESTIONS) {
      allCorrect[q.id] = q.correctIndex;
    }
    const result = evaluatePlacementTest(allCorrect);
    expect(result.level).toBe('B2');
    expect(result.totalScore).toBe(12);
  });

  it('identifies weakestDomain based on missed questions', () => {
    // Miss all grammar questions, get vocabulary & situation right
    const answers: Record<string, number> = {};
    for (const q of PLACEMENT_QUESTIONS) {
      answers[q.id] = q.domain === 'grammar' ? 99 : q.correctIndex;
    }
    const result = evaluatePlacementTest(answers);
    expect(result.weakestDomain).toBe('grammar');
  });

  it('returns sensible suggested tracks for each CEFR level', () => {
    expect(getSuggestedTracksForLevel('A1')).toEqual(['everyday', 'travel']);
    expect(getSuggestedTracksForLevel('A2')).toContain('work');
    expect(getSuggestedTracksForLevel('B2')).toContain('it_support');
  });
});
