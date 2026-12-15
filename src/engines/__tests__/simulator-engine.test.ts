import { describe, expect, it } from 'vitest';
import { SIMULATOR_SCENARIOS } from '@/content/packs/simulator/scenarios';
import { detectEgyptianTraps, evaluateFreeResponse } from '@/engines/simulator-engine';

describe('simulator-engine', () => {
  it('detects common Egyptian literal-translation traps accurately', () => {
    const sample =
      'I am agree with you, let us discuss about the network when I arrive to the office and explain me later.';
    const traps = detectEgyptianTraps(sample);
    const ids = traps.map((t) => t.id);

    expect(ids).toContain('trap_am_agree');
    expect(ids).toContain('trap_discuss_about');
    expect(ids).toContain('trap_arrive_to');
    expect(ids).toContain('trap_explain_me');
  });

  it('penalizes responses containing traps and provides natural B1/B2 upgrades', () => {
    const turn = SIMULATOR_SCENARIOS[0].turns[0];
    const bad = evaluateFreeResponse('I am agree, my name is Ali and I have 22 years.', turn);
    expect(bad.traps.length).toBeGreaterThanOrEqual(2);
    expect(bad.tier).toBe('weak');
    expect(bad.upgradeEn).toBe(turn.naturalUpgradeEn);
  });

  it('rewards strong context-matched responses without traps as natural or pro', () => {
    const turn = SIMULATOR_SCENARIOS[0].turns[0];
    const good = evaluateFreeResponse(
      'Hi Sarah! I am an IT graduate focusing on networking infrastructure and hands-on troubleshooting experience.',
      turn
    );
    expect(good.traps).toEqual([]);
    expect(good.matchedKeywords.length).toBeGreaterThanOrEqual(3);
    expect(['natural', 'pro']).toContain(good.tier);
    expect(good.score).toBeGreaterThanOrEqual(75);
  });
});
