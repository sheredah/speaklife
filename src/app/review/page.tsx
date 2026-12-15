'use client';

import Link from 'next/link';
import {
  Brain,
  Calendar,
  CheckCircle2,
  Eye,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_VOCABULARY } from '@/content/registry';
import {
  buildReviewForecast,
  getDueItems,
  previewNextIntervalAr,
  type SrsRating,
} from '@/engines/srs-engine';
import { emitStorageSync, useSavedItems } from '@/storage/hooks';
import {
  recordActivityAndXp,
  saveItemToLibrary,
  submitSrsReview,
} from '@/storage/repositories';
import { useAudio } from '@/components/audio/AudioProvider';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { EnText } from '@/components/ui/EnText';

export default function SmartReviewPage() {
  const { items: savedItems, loading } = useSavedItems();
  const { playTrack } = useAudio();

  const [revealed, setRevealed] = useState(false);
  const [recallInput, setRecallInput] = useState('');
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [seeding, setSeeding] = useState(false);

  const dueItems = useMemo(() => getDueItems(savedItems), [savedItems]);
  const forecast = useMemo(() => buildReviewForecast(savedItems, new Date(), 7), [savedItems]);

  const currentItem = dueItems[0];

  const ratingButtons: { id: SrsRating; label: string; desc: string; tone: 'rose' | 'amber' | 'primary' | 'emerald' }[] = [
    { id: 'again', label: 'نسيتها (تاني)', desc: 'صعبة — ابدأ من جديد', tone: 'rose' },
    { id: 'hard', label: 'صعبة شوية', desc: 'اتذكرتها بالعافية', tone: 'amber' },
    { id: 'good', label: 'كويس (تم)', desc: 'اتذكرتها بشكل طبيعي', tone: 'primary' },
    { id: 'easy', label: 'سهلة جدًا', desc: 'واضحة من غير تفكير', tone: 'emerald' },
  ];

  async function handleRate(rating: SrsRating) {
    if (!currentItem) return;
    await submitSrsReview(currentItem.id, rating);
    const earnedXp = rating === 'again' ? 3 : 8;
    await recordActivityAndXp({
      kind: 'review',
      minutes: 1,
      xp: earnedXp,
      details: `${currentItem.textEn}:${rating}`,
    });
    setSessionReviewed((c) => c + 1);
    setSessionXp((x) => x + earnedXp);
    setRevealed(false);
    setRecallInput('');
    emitStorageSync();
  }

  async function seedStarterDeck() {
    setSeeding(true);
    try {
      const picks = ALL_VOCABULARY.filter((w) => w.cefr === 'B1' || w.cefr === 'B2').slice(0, 8);
      for (const w of picks) {
        await saveItemToLibrary({
          type: 'word',
          refId: w.id,
          textEn: w.headword,
          textAr: w.arabicEgyptian,
          cefr: w.cefr,
          ipa: w.ipa,
          contextSentenceEn: w.example.en,
          contextSentenceAr: w.example.ar,
          sourceType: 'vocabulary',
          sourceTitle: 'مجموعة البداية B1–B2',
          sourceUrl: `/vocabulary/${w.lemma}`,
          tags: [w.cefr, ...w.topics],
        });
      }
      emitStorageSync();
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Brain className="w-6 h-6 text-[var(--primary)]" />
            <span>المراجعة الذكية (SM-2 Spaced Repetition)</span>
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            النظام بيعرضلك الأول الكلمات والجمل اللي بتنساها أكتر أو قربت تنساها — بالصوت والسياق الأصلي.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge tone="primary">مستحق اليوم: {dueItems.length}</Badge>
          <Badge tone="emerald">اتراجع في الجلسة: {sessionReviewed} (+{sessionXp} XP)</Badge>
        </div>
      </div>

      {/* 7-day forecast strip */}
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[var(--primary)]" />
            <span>خريطة المراجعة للـ 7 أيام الجاية</span>
          </p>
          <span className="text-[11px] text-[var(--text-muted)]">إجمالي مكتبتك: {savedItems.length} عنصر</span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 text-center">
          {forecast.map((day, idx) => (
            <div
              key={day.dateIso}
              className={`p-2 rounded-xl border ${
                idx === 0 && day.count > 0
                  ? 'border-[var(--primary)] bg-[var(--primary)]/10'
                  : 'border-[var(--border)] bg-[var(--surface-muted)]'
              }`}
            >
              <p className="text-[10px] text-[var(--text-muted)] truncate">{day.labelAr}</p>
              <p className="text-sm font-bold mt-0.5">{day.count}</p>
            </div>
          ))}
        </div>
      </Card>

      {loading ? (
        <Card className="p-8 text-center text-sm text-[var(--text-muted)]">جاري تحميل كروت المراجعة...</Card>
      ) : savedItems.length === 0 ? (
        <EmptyState
          title="مفيش كروت مراجعة في مكتبتك لسه"
          description="تقدر تحفظ أي كلمة أو جملة من القارئ والمواقف، أو تحمّل 8 كلمات B1/B2 جاهزة تبدأ بيها فورًا."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={() => void seedStarterDeck()} disabled={seeding}>
                <Sparkles className="w-4 h-4" />
                <span>{seeding ? 'جاري التحميل...' : 'أضف 8 كلمات B1–B2 للمراجعة الآن'}</span>
              </Button>
              <Link
                href="/vocabulary"
                className="px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-[var(--surface-muted)]"
              >
                اختار كلمات من المواضيع
              </Link>
            </div>
          }
        />
      ) : !currentItem ? (
        <Card className="p-8 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-[var(--emerald)] mx-auto" />
          <div className="space-y-1">
            <h2 className="text-xl font-bold">خلصت كل مراجعات النهاردة!</h2>
            <p className="text-sm text-[var(--text-muted)]">
              راجعت {sessionReviewed} كروت وحصلت على {sessionXp} XP. كل حاجة متجدولة في ميعادها الصح حسب SM-2.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              href="/simulator"
              className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold"
            >
              جرّب الكلام في محاكي المواقف
            </Link>
            <Link
              href="/vocabulary"
              className="px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-[var(--surface-muted)]"
            >
              اتعلّم كلمات جديدة من المواضيع
            </Link>
          </div>
        </Card>
      ) : (
        <Card className="p-5 sm:p-8 max-w-2xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {currentItem.cefr && <Badge tone="primary">{currentItem.cefr}</Badge>}
              <Badge>{currentItem.mastery === 'mastered' ? 'متقَن' : 'تحت التثبيت'}</Badge>
              {(currentItem.lapses ?? 0) > 0 && (
                <Badge tone="rose">اتنسى {currentItem.lapses} مرة</Badge>
              )}
            </div>
            <span className="text-xs text-[var(--text-muted)]">متبقي اليوم: {dueItems.length}</span>
          </div>

          {/* Front of card */}
          <div className="p-6 rounded-2xl bg-[var(--surface-muted)] text-center space-y-3">
            <EnText className="text-2xl sm:text-3xl font-bold block">{currentItem.textEn}</EnText>
            {currentItem.ipa && (
              <EnText mono className="text-sm text-[var(--text-muted)] block">
                {currentItem.ipa}
              </EnText>
            )}
            <div className="flex justify-center gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  playTrack({
                    id: currentItem.id,
                    title: currentItem.textEn,
                    subtitle: currentItem.textAr,
                    textEn: currentItem.contextSentenceEn || currentItem.textEn,
                    sourceType: 'library',
                  })
                }
              >
                <Volume2 className="w-4 h-4" />
                <span>اسمع الكلمة والجملة</span>
              </Button>
            </div>
          </div>

          {/* Optional active recall scratchpad before flipping */}
          {!revealed ? (
            <div className="space-y-3">
              <input
                type="text"
                value={recallInput}
                onChange={(e) => setRecallInput(e.target.value)}
                placeholder="(اختياري) حاول تفتكر معناها أو تكتب جملة بيها في دماغك..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              />
              <Button size="lg" className="w-full" onClick={() => setRevealed(true)}>
                <Eye className="w-4 h-4" />
                <span>اكشف المعنى والسياق</span>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2.5">
                <div>
                  <p className="text-[11px] text-[var(--text-muted)]">المعنى بالمصري:</p>
                  <p className="text-base sm:text-lg font-bold">{currentItem.textAr}</p>
                </div>

                {currentItem.contextSentenceEn && (
                  <div className="pt-2 border-t border-[var(--border)] space-y-1">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      السياق الأصلي (من: {currentItem.sourceTitle}):
                    </p>
                    <EnText className="text-sm font-medium block">{currentItem.contextSentenceEn}</EnText>
                    {currentItem.contextSentenceAr && (
                      <p className="text-xs text-[var(--text-muted)]">{currentItem.contextSentenceAr}</p>
                    )}
                  </div>
                )}

                {currentItem.userSentenceEn && (
                  <div className="pt-2 border-t border-[var(--border)] space-y-1">
                    <p className="text-[11px] text-[var(--emerald)]">جملتك الشخصية:</p>
                    <EnText className="text-sm block">{currentItem.userSentenceEn}</EnText>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>قد إيه كان سهل تفتكرها؟ (النظام هيحسب الموعد الجاي)</span>
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ratingButtons.map((btn) => (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => void handleRate(btn.id)}
                      className="p-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)] hover:bg-[var(--primary)]/8 transition cursor-pointer text-center space-y-1"
                    >
                      <span className="text-xs font-bold block">{btn.label}</span>
                      <span className="text-[11px] text-[var(--primary)] font-semibold block">
                        {previewNextIntervalAr(currentItem, btn.id)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
