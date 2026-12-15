'use client';

import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Search,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_MISTAKES } from '@/content/registry';
import {
  MISTAKE_CATEGORY_META,
  type MistakeCategory,
  type MistakeEntry,
} from '@/content/schema/mistake.schema';
import { CEFR_LEVELS, type CefrLevel } from '@/content/schema/types';
import { useAudio } from '@/components/audio/AudioProvider';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { EnText } from '@/components/ui/EnText';
import { Modal } from '@/components/ui/Modal';
import { emitStorageSync, useSavedItems } from '@/storage/hooks';
import { recordActivityAndXp, recordWeakness, saveItemToLibrary } from '@/storage/repositories';

export default function EgyptianMistakesPage() {
  const [catFilter, setCatFilter] = useState<'all' | MistakeCategory>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | CefrLevel>('all');
  const [search, setSearch] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(20);
  const [notice, setNotice] = useState<string | null>(null);

  // Spot-the-Mistake Quick Quiz modal
  const [quizOpen, setQuizOpen] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [qScore, setQScore] = useState(0);
  const [qDone, setQDone] = useState(false);
  const [qFeedback, setQFeedback] = useState<string | null>(null);

  const { playTrack } = useAudio();
  const { items: savedItems } = useSavedItems();

  const savedTexts = useMemo(
    () => new Set(savedItems.map((i) => i.textEn.trim().toLowerCase())),
    [savedItems]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_MISTAKES.filter((m) => {
      if (catFilter !== 'all' && m.category !== catFilter) return false;
      if (levelFilter !== 'all' && m.cefr !== levelFilter) return false;
      if (!q) return true;
      return (
        m.wrongEn.toLowerCase().includes(q) ||
        m.rightEn.toLowerCase().includes(q) ||
        m.arabicContext.toLowerCase().includes(q) ||
        m.whyAr.toLowerCase().includes(q)
      );
    });
  }, [catFilter, levelFilter, search]);

  const quizPool = useMemo(() => {
    const source = filtered.length >= 6 ? filtered : ALL_MISTAKES;
    return source.slice(0, 6);
  }, [filtered]);

  const currentQuiz = quizPool[qIdx];

  async function saveMistakeForReview(m: MistakeEntry) {
    await saveItemToLibrary({
      type: 'sentence',
      refId: m.id,
      textEn: m.rightEn,
      textAr: `${m.arabicContext} (بدل: ${m.wrongEn})`,
      cefr: m.cefr,
      contextSentenceEn: m.extraExampleEn,
      contextSentenceAr: `${m.whyAr} — مثال: ${m.extraExampleAr}`,
      sourceType: 'sentences',
      sourceTitle: 'أخطاء المصريين الشائعة',
      sourceUrl: '/mistakes',
      notes: m.whyAr,
      tags: ['mistakes', m.category, m.cefr],
    });
    emitStorageSync();
    setNotice(`تم حفظ الصياغة الصحيحة في مكتبتك للمراجعة الذكية!`);
  }

  function openQuiz() {
    setQIdx(0);
    setQScore(0);
    setQDone(false);
    setQFeedback(null);
    setQuizOpen(true);
  }

  async function submitQuizAnswer(optIdx: number) {
    if (!currentQuiz) return;
    const isCorrect = optIdx === currentQuiz.quizCorrectIndex;
    const nextScore = isCorrect ? qScore + 1 : qScore;
    if (isCorrect) {
      setQScore(nextScore);
      setQFeedback(`صح! الصح هي: "${currentQuiz.rightEn}"`);
    } else {
      setQFeedback(`الصح: "${currentQuiz.rightEn}" — السبب: ${currentQuiz.whyAr}`);
      await recordWeakness({
        category: 'grammar',
        refId: currentQuiz.id,
        labelEn: currentQuiz.rightEn,
        labelAr: currentQuiz.arabicContext,
      });
      emitStorageSync();
    }

    if (qIdx + 1 < quizPool.length) {
      setQIdx((i) => i + 1);
    } else {
      setQDone(true);
      await recordActivityAndXp({
        kind: 'mistakes',
        minutes: 4,
        xp: Math.max(10, nextScore * 10),
        details: `mistakes_quiz:${catFilter}`,
      });
      emitStorageSync();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-[var(--amber)]" />
            <span>أخطاء المتعلمين المصريين الشائعة ({ALL_MISTAKES.length} خطأ)</span>
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            قائمة عملية مركزة للغلطات اللي بننقلها حرفيًا من العربي في الشغل والإنترفيوهات والكلام اليومي — الغلط ❌ قصاده الصح ✅ والسبب بالمصري.
          </p>
        </div>

        <Button variant="emerald" size="sm" onClick={openQuiz}>
          <Sparkles className="w-4 h-4" />
          <span>اختبار اكتشف الصح (6 أسئلة)</span>
        </Button>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => { setCatFilter('all'); setVisibleLimit(20); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition ${
            catFilter === 'all'
              ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
              : 'bg-[var(--surface)] border-[var(--border)] hover:bg-[var(--surface-muted)]'
          }`}
        >
          الكل ({ALL_MISTAKES.length})
        </button>
        {(Object.keys(MISTAKE_CATEGORY_META) as MistakeCategory[]).map((cat) => {
          const count = ALL_MISTAKES.filter((m) => m.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => { setCatFilter(cat); setVisibleLimit(20); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                catFilter === cat
                  ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                  : 'bg-[var(--surface)] border-[var(--border)] hover:bg-[var(--surface-muted)]'
              }`}
            >
              {MISTAKE_CATEGORY_META[cat].labelAr} ({count})
            </button>
          );
        })}
      </div>

      {/* Search + level filter */}
      <Card className="p-4 grid sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="دور بكلمة (agree، discuss، borrow، since)..."
            className="w-full pr-9 pl-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
          />
        </div>
        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value as 'all' | CefrLevel)}
          aria-label="فلتر المستوى"
          className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
        >
          <option value="all">كل المستويات (A1–B2)</option>
          {CEFR_LEVELS.map((l) => (
            <option key={l} value={l}>مستوى {l}</option>
          ))}
        </select>
      </Card>

      {notice && (
        <div className="p-3 rounded-xl bg-[var(--emerald-soft)] text-[var(--emerald)] text-xs sm:text-sm font-medium">
          {notice}
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          title="مفيش أخطاء مطابقة لبحثك"
          description="جرّب تمسح البحث أو اختار الكل."
          action={<Button onClick={() => { setSearch(''); setCatFilter('all'); setLevelFilter('all'); }}>عرض الكل</Button>}
        />
      ) : (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.slice(0, visibleLimit).map((m) => {
              const isSaved = savedTexts.has(m.rightEn.trim().toLowerCase());
              return (
                <Card key={m.id} className="p-4 sm:p-5 space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge tone="primary">{m.cefr}</Badge>
                        <Badge>{MISTAKE_CATEGORY_META[m.category].labelAr}</Badge>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label={`استمع للجملة الصح`}
                          onClick={() =>
                            playTrack({
                              id: m.id,
                              title: m.rightEn,
                              subtitle: m.arabicContext,
                              textEn: `${m.rightEn}. ${m.extraExampleEn}`,
                              sourceType: 'sentence',
                            })
                          }
                          className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                        </button>
                        <button
                          type="button"
                          aria-label="احفظ للمراجعة"
                          onClick={() => void saveMistakeForReview(m)}
                          className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer"
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-4 h-4 text-[var(--emerald)]" />
                          ) : (
                            <Bookmark className="w-4 h-4 text-[var(--text-muted)]" />
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs font-bold text-[var(--text-muted)]">المعنى: {m.arabicContext}</p>

                    <div className="space-y-2">
                      <div className="p-2.5 rounded-xl bg-[var(--rose-soft)] border border-[var(--rose)]/20 flex items-start gap-2">
                        <XCircle className="w-4 h-4 text-[var(--rose)] shrink-0 mt-0.5" />
                        <EnText className="text-sm font-medium line-through opacity-85">{m.wrongEn}</EnText>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[var(--emerald-soft)] border border-[var(--emerald)]/25 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[var(--emerald)] shrink-0 mt-0.5" />
                        <EnText className="text-sm font-bold">{m.rightEn}</EnText>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm leading-relaxed">{m.whyAr}</p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-0.5">
                    <EnText className="text-xs font-medium block">{m.extraExampleEn}</EnText>
                    <p className="text-[11px] text-[var(--text-muted)]">{m.extraExampleAr}</p>
                  </div>
                </Card>
              );
            })}
          </div>

          {filtered.length > visibleLimit && (
            <div className="flex justify-center">
              <Button variant="outline" onClick={() => setVisibleLimit((n) => n + 20)}>
                عرض المزيد ({filtered.length - visibleLimit} خطأ متبقي)
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Quick Mistakes Quiz */}
      <Modal open={quizOpen} onClose={() => setQuizOpen(false)} title="اختبار اكتشف الجملة الصحيحة">
        {!qDone && currentQuiz ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>سؤال {qIdx + 1} من {quizPool.length}</span>
              <span>النتيجة: {qScore}</span>
            </div>
            {qFeedback && (
              <div className="p-3 rounded-xl bg-[var(--surface-muted)] text-xs leading-relaxed">
                {qFeedback}
              </div>
            )}
            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
              <p className="text-xs text-[var(--text-muted)]">اختار الجملة السليمة للمعنى:</p>
              <p className="text-base font-bold">{currentQuiz.arabicContext}</p>
            </div>
            <div className="space-y-2">
              {currentQuiz.quizOptions.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => void submitQuizAnswer(idx)}
                  className="w-full text-left p-3.5 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--primary)]/6 transition cursor-pointer"
                  dir="ltr"
                >
                  <EnText className="text-sm font-medium">{opt}</EnText>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center space-y-4 py-4">
            <CheckCircle2 className="w-10 h-10 text-[var(--emerald)] mx-auto" />
            <p className="text-xl font-bold">
              أحرزت {qScore} من {quizPool.length}!
            </p>
            {qFeedback && <p className="text-xs text-[var(--text-muted)]">{qFeedback}</p>}
            <div className="flex justify-center gap-2">
              <Button onClick={openQuiz}>جرّب تاني</Button>
              <Button variant="outline" onClick={() => setQuizOpen(false)}>إغلاق</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
