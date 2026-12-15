'use client';

import Link from 'next/link';
import { Bookmark, BookmarkCheck, Search, Sparkles, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ALL_SENTENCES, ALL_SITUATIONS, ALL_VOCABULARY } from '@/content/registry';
import { searchIntentOffline } from '@/engines/search-intent';
import { saveItemToLibrary } from '@/storage/repositories';
import { emitStorageSync, useSavedItems } from '@/storage/hooks';
import { useAudio } from '../audio/AudioProvider';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { EnText } from '../ui/EnText';
import { Modal } from '../ui/Modal';

const QUICK_PROMPTS = [
  'عايز أقول لمديري إني خلصت المهمة',
  'هتأخر نص ساعة عشان الزحمة',
  'الطابعة مش شغالة',
  'معرفش الإجابة في الإنترفيو',
  'ممكن تشرح بطريقة تانية',
  'النت فاصل على جهازي',
];

export function WhatShouldISayModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const { playTrack } = useAudio();
  const { items: savedItems } = useSavedItems();

  const savedTexts = useMemo(
    () => new Set(savedItems.map((i) => i.textEn.trim().toLowerCase())),
    [savedItems]
  );

  useEffect(() => {
    if (!open) setSavedNotice(null);
  }, [open]);

  const results = useMemo(
    () =>
      searchIntentOffline({
        query,
        sentences: ALL_SENTENCES,
        situations: ALL_SITUATIONS,
        vocabulary: ALL_VOCABULARY,
      }),
    [query]
  );

  async function handleSaveSentence(s: (typeof ALL_SENTENCES)[number]) {
    await saveItemToLibrary({
      type: s.isRescuePhrase ? 'phrase' : 'sentence',
      refId: s.id,
      textEn: s.natural,
      textAr: s.arabicMeaning,
      cefr: s.cefr,
      contextSentenceEn: s.natural,
      contextSentenceAr: s.arabicMeaning,
      sourceType: 'sentences',
      sourceTitle: 'أقول إيه هنا؟ — بحث ذكي',
      sourceUrl: '/sentences',
      tags: [s.category, ...(s.isRescuePhrase ? ['rescue'] : [])],
    });
    emitStorageSync();
    setSavedNotice(`تم حفظ "${s.natural}" في مكتبتك!`);
  }

  return (
    <Modal open={open} onClose={onClose} title="أقول إيه هنا؟ — ابحث بالمصري أو بالإنجليزي" maxWidth="max-w-3xl">
      <div className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="اكتب اللي عاوز تقوله... مثلاً: عايز أقول لمديري إني خلصت المهمة"
            className="w-full pr-10 pl-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setQuery(p)}
              className="text-xs px-2.5 py-1 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] hover:border-[var(--primary)] transition cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>

        {savedNotice && (
          <div className="p-2.5 rounded-xl bg-[var(--emerald-soft)] text-[var(--emerald)] text-xs font-medium">
            {savedNotice}
          </div>
        )}

        <div className="space-y-3">
          {results.sentences.length === 0 && results.situations.length === 0 && (
            <div className="p-6 text-center rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/40 space-y-2">
              <p className="text-sm font-semibold">ملقيناش تطابق مباشر للجملة دي</p>
              <p className="text-xs text-[var(--text-muted)]">
                جرب كلمات أبسط بالمصري (زي: تأخير، طابعة، إنترفيو، إجازة، DNS) أو تصفح مكتبة المواقف.
              </p>
              <Link href="/sentences" onClick={onClose} className="inline-block text-xs text-[var(--primary)] underline">
                افتح مكتبة الجمل الكاملة
              </Link>
            </div>
          )}

          {results.sentences.slice(0, 5).map((s) => {
            const isSaved = savedTexts.has(s.natural.trim().toLowerCase());
            return (
              <div
                key={s.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge tone="primary">{s.cefr}</Badge>
                      {s.isRescuePhrase && <Badge tone="amber">جملة إنقاذ</Badge>}
                      <span className="text-xs text-[var(--text-muted)]">{s.arabicMeaning}</span>
                    </div>
                    <div className="pt-1">
                      <EnText className="text-base font-bold block">{s.natural}</EnText>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        playTrack({
                          id: s.id,
                          title: s.natural,
                          subtitle: s.arabicMeaning,
                          textEn: s.natural,
                          sourceType: 'sentence',
                        })
                      }
                      aria-label="استمع للنطق"
                      className="p-2 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                    </button>
                    <Button
                      size="sm"
                      variant={isSaved ? 'emerald' : 'outline'}
                      onClick={() => void handleSaveSentence(s)}
                    >
                      {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                      <span>{isSaved ? 'محفوظة' : 'احفظ'}</span>
                    </Button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
                    <span className="text-[11px] font-semibold text-[var(--primary)] block mb-1">
                      رسمي أكتر (Formal):
                    </span>
                    <EnText className="text-xs">{s.formal}</EnText>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
                    <span className="text-[11px] font-semibold text-[var(--amber)] block mb-1">
                      ودي / سريع (Casual):
                    </span>
                    <EnText className="text-xs">{s.casual}</EnText>
                  </div>
                </div>

                <p className="text-xs text-[var(--text-muted)]">
                  <strong className="text-[var(--text)]">إمتى تستخدمها:</strong> {s.usageAr}
                </p>

                {s.expectedReplies[0] && (
                  <div className="text-xs bg-[var(--surface-muted)]/70 rounded-xl p-2.5">
                    <span className="font-semibold">رد متوقع: </span>
                    <EnText className="font-medium">{s.expectedReplies[0].en}</EnText>
                    <span className="text-[var(--text-muted)]"> — {s.expectedReplies[0].ar}</span>
                  </div>
                )}
              </div>
            );
          })}

          {results.situations.length > 0 && (
            <div className="pt-2 space-y-2">
              <p className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>مواقف كاملة مرتبطة ببحثك:</span>
              </p>
              <div className="grid sm:grid-cols-2 gap-2">
                {results.situations.slice(0, 4).map((sit) => (
                  <Link
                    key={sit.slug}
                    href={`/situations/${sit.slug}`}
                    onClick={onClose}
                    className="p-3 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] bg-[var(--surface)] transition block"
                  >
                    <p className="text-sm font-semibold">{sit.titleAr}</p>
                    <EnText className="text-xs text-[var(--text-muted)]">{sit.titleEn}</EnText>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
