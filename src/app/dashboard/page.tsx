'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookOpen,
  Brain,
  Clock,
  Compass,
  FileText,
  Flame,
  Headphones,
  MessageCircle,
  Moon,
  Sparkles,
  Timer,
  Volume2,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ALL_MISTAKES, ALL_SITUATIONS, ALL_VOCABULARY, getWordOfTheDay } from '@/content/registry';
import { CEFR_LABELS_AR, LEARNING_GOALS_META } from '@/content/schema/types';
import { buildPersonalJourney } from '@/engines/personal-journey';
import { getDueItems } from '@/engines/srs-engine';
import { emitStorageSync, useLearningSnapshot, useSavedItems, useUserProfile } from '@/storage/hooks';
import { recordActivityAndXp } from '@/storage/repositories';
import { useAudio } from '@/components/audio/AudioProvider';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EnText } from '@/components/ui/EnText';
import { Modal } from '@/components/ui/Modal';

function getGreetingAr(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'صباح الخير!';
  if (hour < 18) return 'مساء النور!';
  return 'مساء الخير!';
}

export default function DashboardPage() {
  const { profile, loading: profileLoading } = useUserProfile();
  const { items: savedItems } = useSavedItems();
  const { situationsProgress, weaknesses, todayActivity } = useLearningSnapshot();
  const { playTrack } = useAudio();

  const [challengeOpen, setChallengeOpen] = useState(false);
  const [bedtimeOpen, setBedtimeOpen] = useState(false);

  // 60s Challenge state
  const [cTimeLeft, setCTimeLeft] = useState(60);
  const [cIndex, setCIndex] = useState(0);
  const [cScore, setCScore] = useState(0);
  const [cDone, setCDone] = useState(false);

  const challengePool = useMemo(() => {
    const levelPool = ALL_VOCABULARY.filter((v) => v.cefr === profile.level);
    return (levelPool.length >= 6 ? levelPool : ALL_VOCABULARY).slice(0, 8);
  }, [profile.level]);

  useEffect(() => {
    if (!challengeOpen || cDone) return;
    if (cTimeLeft <= 0) {
      setCDone(true);
      void recordActivityAndXp({ kind: 'challenge_60s', minutes: 1, xp: cScore * 10 }).then(() =>
        emitStorageSync()
      );
      return;
    }
    const timer = setTimeout(() => setCTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [challengeOpen, cDone, cTimeLeft, cScore]);

  function startChallenge60s() {
    setCTimeLeft(60);
    setCIndex(0);
    setCScore(0);
    setCDone(false);
    setChallengeOpen(true);
  }

  function handleChallengeAnswer(chosenLemma: string) {
    const currentWord = challengePool[cIndex];
    if (!currentWord) return;
    const isCorrect = chosenLemma === currentWord.lemma;
    const nextScore = isCorrect ? cScore + 1 : cScore;
    if (isCorrect) setCScore(nextScore);

    if (cIndex + 1 < challengePool.length) {
      setCIndex((i) => i + 1);
    } else {
      setCDone(true);
      void recordActivityAndXp({ kind: 'challenge_60s', minutes: 1, xp: nextScore * 10 }).then(() =>
        emitStorageSync()
      );
    }
  }

  const journey = useMemo(
    () =>
      buildPersonalJourney({
        profile,
        situations: ALL_SITUATIONS,
        vocabulary: ALL_VOCABULARY,
        situationsProgress,
        savedItems,
        weaknesses,
      }),
    [profile, situationsProgress, savedItems, weaknesses]
  );

  const wordOfDay = useMemo(() => getWordOfTheDay(), []);
  const todayMinutes = todayActivity.reduce((sum, a) => sum + a.minutes, 0);
  const dueReviewCount = useMemo(() => getDueItems(savedItems).length, [savedItems]);

  const currentChallengeWord = challengePool[cIndex];
  const challengeOptions = useMemo(() => {
    if (!currentChallengeWord) return [];
    const distractors = ALL_VOCABULARY.filter((v) => v.lemma !== currentChallengeWord.lemma).slice(
      (cIndex * 3) % Math.max(1, ALL_VOCABULARY.length - 4),
      ((cIndex * 3) % Math.max(1, ALL_VOCABULARY.length - 4)) + 3
    );
    return [currentChallengeWord, ...distractors].sort((a, b) =>
      a.lemma.localeCompare(b.lemma)
    );
  }, [currentChallengeWord, cIndex]);

  return (
    <div className="space-y-6">
      {/* Calm Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-wide text-[var(--primary)] uppercase">
            <EnText>YOUR LEARNING SPACE</EnText>
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold">
            {getGreetingAr()} هتتمرن على إيه النهاردة؟
          </h1>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Badge tone="primary">{profileLoading ? '...' : CEFR_LABELS_AR[profile.level]}</Badge>
            {profile.goals.slice(0, 3).map((g) => (
              <Badge key={g}>{LEARNING_GOALS_META[g].labelAr}</Badge>
            ))}
            {!profile.onboardingCompleted && (
              <Link href="/onboarding" className="text-xs text-[var(--primary)] underline">
                حدّد مستواك وأهدافك
              </Link>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] flex items-center gap-2 text-xs">
            <Flame className="w-4 h-4 text-[var(--amber)]" />
            <span>
              <strong>{profile.streakDays}</strong> يوم متواصل
            </span>
          </div>
          <div className="px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] flex items-center gap-2 text-xs">
            <Zap className="w-4 h-4 text-[var(--emerald)]" />
            <span>
              <strong>{profile.xp}</strong> XP
            </span>
          </div>
        </div>
      </div>

      {/* Primary Hero Card: Your Daily Learning Plan */}
      <Card className="p-5 sm:p-6 space-y-5 border-2 border-[var(--primary)]/20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold">خطتك اليومية — {journey.totalMinutes} دقيقة</h2>
              <Badge tone="emerald">أنجزت {todayMinutes} د اليوم</Badge>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              خطة خفيفة ومركزة مناسبة لوقتك النهاردة: كلمة + موقف حقيقي + تثبيت.
            </p>
          </div>
          <Link
            href={journey.steps[1]?.href ?? '/situations'}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold hover:bg-[var(--primary-hover)] transition shadow-sm"
          >
            <span>ابدأ التدريب الآن</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-3">
          {journey.steps.map((step) => (
            <Link
              key={step.id}
              href={step.href}
              className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] hover:border-[var(--primary)] transition flex flex-col justify-between gap-2"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-[var(--primary)] font-semibold">
                  <span>{step.titleAr}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {step.minutes} د
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{step.subtitleAr}</p>
              </div>
              <span className="text-xs font-semibold text-[var(--text)] inline-flex items-center gap-1">
                {step.ctaAr}
                <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </Card>

      {/* Clean 4-tile Shortcut Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Link href="/vocabulary">
          <Card className="p-4 hover:border-[var(--primary)] transition h-full space-y-1.5">
            <BookOpen className="w-5 h-5 text-[var(--primary)]" />
            <h3 className="font-bold text-sm">الكلمات والمواضيع</h3>
            <p className="text-xs text-[var(--text-muted)]">20 موضوعًا و{ALL_VOCABULARY.length}+ كلمة</p>
          </Card>
        </Link>
        <Link href="/situations">
          <Card className="p-4 hover:border-[var(--primary)] transition h-full space-y-1.5">
            <Compass className="w-5 h-5 text-[var(--emerald)]" />
            <h3 className="font-bold text-sm">المواقف</h3>
            <p className="text-xs text-[var(--text-muted)]">محاكاة حوارية A1–B2</p>
          </Card>
        </Link>
        <Link href="/reader">
          <Card className="p-4 hover:border-[var(--primary)] transition h-full space-y-1.5">
            <FileText className="w-5 h-5 text-[var(--amber)]" />
            <h3 className="font-bold text-sm">القارئ التفاعلي</h3>
            <p className="text-xs text-[var(--text-muted)]">اقرأ نص واحفظ بسياقه</p>
          </Card>
        </Link>
        <Link href="/library">
          <Card className="p-4 hover:border-[var(--primary)] transition h-full space-y-1.5">
            <Bookmark className="w-5 h-5 text-[var(--rose)]" />
            <h3 className="font-bold text-sm">مكتبتي ({savedItems.length})</h3>
            <p className="text-xs text-[var(--text-muted)]">راجع اللي حفظته أو اسمعه</p>
          </Card>
        </Link>
      </div>

      {/* Phase 2 Advanced Fluency Tools (Direct 1-tap access on Desktop & Mobile) */}
      <div className="space-y-2.5">
        <h2 className="text-sm font-bold text-[var(--text-muted)]">أدوات الطلاقة والتدريب العملي</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Link href="/simulator">
            <Card className="p-4 hover:border-[var(--primary)] transition h-full space-y-1.5">
              <MessageCircle className="w-5 h-5 text-[var(--primary)]" />
              <h3 className="font-bold text-sm">محاكي المحادثة</h3>
              <p className="text-xs text-[var(--text-muted)]">اكتب ردك واكشف الترجمة الحرفية</p>
            </Card>
          </Link>
          <Link href="/shadowing">
            <Card className="p-4 hover:border-[var(--primary)] transition h-full space-y-1.5">
              <Headphones className="w-5 h-5 text-[var(--emerald)]" />
              <h3 className="font-bold text-sm">Shadowing Studio</h3>
              <p className="text-xs text-[var(--text-muted)]">استماع بدون نص وترديد</p>
            </Card>
          </Link>
          <Link href="/mistakes">
            <Card className="p-4 hover:border-[var(--primary)] transition h-full space-y-1.5">
              <AlertTriangle className="w-5 h-5 text-[var(--amber)]" />
              <h3 className="font-bold text-sm">أخطاء المصريين ({ALL_MISTAKES.length})</h3>
              <p className="text-xs text-[var(--text-muted)]">تجنّب أشهر أخطاء الكلام</p>
            </Card>
          </Link>
          <Link href="/review">
            <Card className="p-4 hover:border-[var(--primary)] transition h-full space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Brain className="w-5 h-5 text-[var(--rose)]" />
                {dueReviewCount > 0 && <Badge tone="rose">{dueReviewCount} اليوم</Badge>}
              </div>
              <h3 className="font-bold text-sm">المراجعة الذكية (SRS)</h3>
              <p className="text-xs text-[var(--text-muted)]">تثبيت متباعد SM-2</p>
            </Card>
          </Link>
        </div>
      </div>

      {/* Continue Learning + Adaptive Recommendation + Micro-sessions */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="p-5 space-y-3">
          <p className="text-xs font-semibold text-[var(--text-muted)]">كمّل من حيث وقفت</p>
          <div>
            <h3 className="font-bold text-base">{journey.continueItem.titleAr}</h3>
            <EnText className="text-xs text-[var(--text-muted)]">{journey.continueItem.titleEn}</EnText>
          </div>
          <div className="space-y-1">
            <div className="h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden">
              <div
                className="h-full bg-[var(--emerald)] rounded-full transition-all"
                style={{ width: `${journey.continueItem.progressPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-[var(--text-muted)]">
              إنجاز {journey.continueItem.progressPercent}%
            </p>
          </div>
          <Link
            href={journey.continueItem.href}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:underline"
          >
            <span>متابعة الموقف</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </Card>

        <Card className="p-5 space-y-3">
          <p className="text-xs font-semibold text-[var(--primary)] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ترشيح ذكي ليك</span>
          </p>
          <p className="text-xs text-[var(--text-muted)]">{journey.adaptiveRecommendation.reasonAr}</p>
          <h3 className="font-bold text-sm">{journey.adaptiveRecommendation.titleAr}</h3>
          <Link
            href={journey.adaptiveRecommendation.href}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:underline"
          >
            <span>افتح الترشيح</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </Card>

        <Card className="p-5 space-y-3">
          <p className="text-xs font-semibold text-[var(--text-muted)]">جلسات خاطفة (Micro-Sessions)</p>
          <div className="flex flex-col gap-2">
            <Button variant="outline" size="sm" onClick={startChallenge60s} className="justify-between">
              <span className="inline-flex items-center gap-2">
                <Timer className="w-4 h-4 text-[var(--amber)]" />
                <span>تحدي 60 ثانية</span>
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">اختبار سرعة</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => setBedtimeOpen(true)} className="justify-between">
              <span className="inline-flex items-center gap-2">
                <Moon className="w-4 h-4 text-[var(--primary)]" />
                <span>مراجعة قبل النوم</span>
              </span>
              <span className="text-[11px] text-[var(--text-muted)]">{savedItems.length} محفوظ</span>
            </Button>
          </div>
          <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] text-[var(--text-muted)]">كلمة اليوم</p>
              <Link href={`/vocabulary/${wordOfDay.lemma}`} className="font-en font-bold text-sm hover:text-[var(--primary)]">
                {wordOfDay.headword}
              </Link>
              <span className="text-xs text-[var(--text-muted)]"> — {wordOfDay.arabicEgyptian}</span>
            </div>
            <button
              type="button"
              aria-label="نطق كلمة اليوم"
              onClick={() =>
                playTrack({
                  id: wordOfDay.id,
                  title: wordOfDay.headword,
                  subtitle: wordOfDay.arabicEgyptian,
                  textEn: wordOfDay.headword,
                  sourceType: 'word',
                })
              }
              className="p-2 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
            >
              <Volume2 className="w-4 h-4 text-[var(--primary)]" />
            </button>
          </div>
        </Card>
      </div>

      {/* 60s Challenge Modal */}
      <Modal open={challengeOpen} onClose={() => setChallengeOpen(false)} title="تحدي 60 ثانية — سرعة الفهم">
        {!cDone && currentChallengeWord ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <Badge tone="amber">الوقت المتبقي: {cTimeLeft} ث</Badge>
              <span>
                سؤال {cIndex + 1} / {challengePool.length} · النتيجة: {cScore}
              </span>
            </div>
            <div className="p-4 rounded-xl bg-[var(--surface-muted)] text-center space-y-1">
              <p className="text-xs text-[var(--text-muted)]">اختار الكلمة الإنجليزية اللي معناها:</p>
              <p className="text-lg font-bold">{currentChallengeWord.arabicEgyptian}</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {challengeOptions.map((opt) => (
                <button
                  key={opt.lemma}
                  type="button"
                  onClick={() => handleChallengeAnswer(opt.lemma)}
                  className="p-3.5 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--primary)]/8 transition cursor-pointer text-center"
                >
                  <EnText className="text-base font-bold">{opt.headword}</EnText>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center space-y-4 py-4">
            <p className="text-2xl font-bold">
              أحرزت {cScore} من {challengePool.length}!
            </p>
            <p className="text-sm text-[var(--text-muted)]">
              تم إضافة {cScore * 10} XP لنقاطك وتحديث سجل نشاطك اليومي.
            </p>
            <div className="flex justify-center gap-2">
              <Button onClick={startChallenge60s}>العب جولة تانية</Button>
              <Button variant="outline" onClick={() => setChallengeOpen(false)}>
                إغلاق
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Bedtime Review Modal */}
      <Modal open={bedtimeOpen} onClose={() => setBedtimeOpen(false)} title="مراجعة النهاردة / قبل النوم">
        {savedItems.length === 0 ? (
          <div className="text-center space-y-3 py-4">
            <p className="text-sm font-semibold">مكتبتك لسه فاضية!</p>
            <p className="text-xs text-[var(--text-muted)]">
              احفظ كلمات أو جمل من المواقف أو القارئ التفاعلي، وهتلاقيها هنا للمراجعة السريعة قبل النوم.
            </p>
            <Link
              href="/reader"
              onClick={() => setBedtimeOpen(false)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-sm font-medium"
            >
              جرّب القارئ التفاعلي
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-[var(--text-muted)]">
              مرّ بعينك واسمع آخر {Math.min(5, savedItems.length)} عناصر حفظتها بسياقها:
            </p>
            {savedItems.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <EnText className="text-sm font-bold block">{item.textEn}</EnText>
                  <p className="text-xs text-[var(--text-muted)]">{item.textAr}</p>
                  <EnText className="text-[11px] text-[var(--text-muted)] block">
                    “{item.contextSentenceEn}”
                  </EnText>
                </div>
                <button
                  type="button"
                  aria-label="تشغيل الصوت"
                  onClick={() =>
                    playTrack({
                      id: item.id,
                      title: item.textEn,
                      subtitle: item.textAr,
                      textEn: item.contextSentenceEn || item.textEn,
                      sourceType: 'library',
                    })
                  }
                  className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
                >
                  <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                </button>
              </div>
            ))}
            <div className="pt-2 flex justify-end">
              <Link
                href="/library"
                onClick={() => setBedtimeOpen(false)}
                className="text-xs font-semibold text-[var(--primary)] hover:underline"
              >
                افتح مكتبتي الكاملة
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
