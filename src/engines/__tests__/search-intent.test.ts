import { describe, expect, it } from 'vitest';
import { normalizeSearchText, searchIntentOffline } from '@/engines/search-intent';
import { ALL_SENTENCES, ALL_SITUATIONS, ALL_VOCABULARY } from '@/content/registry';

describe('search-intent', () => {
  it('normalizes Arabic diacritics, alef variants, teh marbuta, and alef maksura', () => {
    expect(normalizeSearchText('أَنَا عَايِز أَقُول لإِدارة الشَرِكَة')).toBe(
      'انا عايز اقول لاداره الشركه'
    );
    expect(normalizeSearchText('إبلاغ على مشكلة في الطابعة')).toBe(
      'ابلاغ علي مشكله في الطابعه'
    );
  });

  it('matches Arabic manager task completion query against starter sentences', () => {
    const res = searchIntentOffline({
      query: 'عايز اقول لمديري اني خلصت المهمة',
      sentences: ALL_SENTENCES,
      situations: ALL_SITUATIONS,
      vocabulary: ALL_VOCABULARY,
    });
    expect(res.sentences.length).toBeGreaterThan(0);
    const combinedText = res.sentences
      .slice(0, 5)
      .map((s) => `${s.natural} ${s.arabicMeaning} ${s.intentAr.join(' ')}`)
      .join(' ');
    expect(combinedText.toLowerCase()).toMatch(/task|finished|completed|done|مدير|المهم/);
  });

  it('matches printer problem query in both sentences and situations', () => {
    const res = searchIntentOffline({
      query: 'الطابعة مش شغالة',
      sentences: ALL_SENTENCES,
      situations: ALL_SITUATIONS,
      vocabulary: ALL_VOCABULARY,
    });
    expect(res.sentences.length + res.situations.length).toBeGreaterThan(0);
    const hasPrinter =
      res.sentences.some((s) => /printer|طابع/i.test(`${s.natural} ${s.arabicMeaning}`)) ||
      res.situations.some((s) => /printer|طابع/i.test(`${s.titleEn} ${s.titleAr}`));
    expect(hasPrinter).toBe(true);
  });

  it('matches "معرفش الاجابة" rescue intent query', () => {
    const res = searchIntentOffline({
      query: 'معرفش الاجابة',
      sentences: ALL_SENTENCES,
      situations: ALL_SITUATIONS,
      vocabulary: ALL_VOCABULARY,
    });
    expect(res.sentences.length).toBeGreaterThan(0);
    expect(
      res.sentences.some((s) => s.isRescuePhrase || /know|sure|answer|check|معرفش/i.test(s.natural + s.arabicMeaning))
    ).toBe(true);
  });

  it('returns sensible starter defaults when query is empty', () => {
    const res = searchIntentOffline({
      query: '   ',
      sentences: ALL_SENTENCES,
      situations: ALL_SITUATIONS,
      vocabulary: ALL_VOCABULARY,
    });
    expect(res.sentences.length).toBe(6);
    expect(res.situations.length).toBe(4);
    expect(res.vocabulary.length).toBe(0);
  });
});
