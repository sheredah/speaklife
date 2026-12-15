'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Sparkles, Target } from 'lucide-react';
import { useState } from 'react';
import {
  CEFR_LABELS_AR,
  CEFR_LEVELS,
  LEARNING_GOALS_META,
  type CefrLevel,
  type DailyMinutes,
  type LearningGoal,
} from '@/content/schema/types';
import {
  evaluatePlacementTest,
  PLACEMENT_QUESTIONS,
  type PlacementResult,
} from '@/engines/placement-engine';
import { updateProfile } from '@/storage/repositories';
import { emitStorageSync } from '@/storage/hooks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EnText } from '@/components/ui/EnText';

const DAILY_OPTIONS: { minutes: DailyMinutes; label: string; desc: string }[] = [
  { minutes: 5, label: '5 دقايق', desc: 'خفيف للأيام المضغوطة' },
  { minutes: 10, label: '10 دقايق', desc: 'توازن يومي سريع' },
  { minutes: 15, label: '15 دقيقة', desc: 'موصى به للتقدم الثابت' },
  { minutes: 30, label: '30 دقيقة', desc: 'تركيز عميق وأسرع' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedGoals, setSelectedGoals] = useState<LearningGoal[]>(['everyday', 'work']);
  const [dailyMinutes, setDailyMinutes] = useState<DailyMinutes>(15);

  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [placementResult, setPlacementResult] = useState<PlacementResult | null>(null);
  const [manualLevel, setManualLevel] = useState<CefrLevel>('A2');
  const [saving, setSaving] = useState(false);

  const allGoals = Object.keys(LEARNING_GOALS_META) as LearningGoal[];
  const currentQ = PLACEMENT_QUESTIONS[qIndex];

  function toggleGoal(goal: LearningGoal) {
    setSelectedGoals((prev) => {
      if (prev.includes(goal)) {
        return prev.length > 1 ? prev.filter((g) => g !== goal) : prev;
      }
      return [...prev, goal];
    });
  }

  function handleAnswer(optionIdx: number) {
    const nextAnswers = { ...answers, [currentQ.id]: optionIdx };
    setAnswers(nextAnswers);
    if (qIndex + 1 < PLACEMENT_QUESTIONS.length) {
      setQIndex(qIndex + 1);
    } else {
      const res = evaluatePlacementTest(nextAnswers);
      setPlacementResult(res);
      setManualLevel(res.level);
      setStep(3);
    }
  }

  function skipTestWithLevel(lvl: CefrLevel) {
    setPlacementResult(null);
    setManualLevel(lvl);
    setStep(3);
  }

  async function finishOnboarding() {
    setSaving(true);
    try {
      await updateProfile({
        goals: selectedGoals,
        dailyMinutes,
        level: manualLevel,
        placementScore: placementResult?.totalScore,
        onboardingCompleted: true,
      });
      emitStorageSync();
      router.push('/dashboard');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-2">
      {/* Step progress */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((s) => (
            <span
              key={s}
              className={`h-2 rounded-full transition-all ${
                step >= s ? 'w-10 bg-[var(--primary)]' : 'w-6 bg-[var(--border)]'
              }`}
            />
          ))}
        </div>
        <span className="text-xs text-[var(--text-muted)]">الخطوة {step} من 3</span>
      </div>

      {step === 1 && (
        <Card className="p-6 space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Target className="w-6 h-6 text-[var(--primary)]" />
              <span>بتتعلم الإنجليزي ليه الفترة دي؟</span>
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              اختار هدف أو أكتر عشان نرتبلك المواقف والكلمات اللي تخدم يومك وشغلك.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {allGoals.map((goal) => {
              const meta = LEARNING_GOALS_META[goal];
              const active = selectedGoals.includes(goal);
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() => toggleGoal(goal)}
                  aria-pressed={active}
                  className={`text-right p-4 rounded-2xl border transition cursor-pointer space-y-1 ${
                    active
                      ? 'border-[var(--primary)] bg-[var(--primary)]/8 ring-1 ring-[var(--primary)]'
                      : 'border-[var(--border)] bg-[var(--bg)]/50 hover:bg-[var(--surface-muted)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm">{meta.labelAr}</span>
                    {active && <CheckCircle2 className="w-4 h-4 text-[var(--primary)] shrink-0" />}
                  </div>
                  <EnText className="text-xs text-[var(--primary)] block">{meta.labelEn}</EnText>
                  <p className="text-xs text-[var(--text-muted)]">{meta.descAr}</p>
                </button>
              );
            })}
          </div>

          <div className="space-y-3 pt-2 border-t border-[var(--border)]">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--primary)]" />
              <span>وقتك اليومي المتاح للمذاكرة:</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {DAILY_OPTIONS.map((opt) => {
                const active = dailyMinutes === opt.minutes;
                return (
                  <button
                    key={opt.minutes}
                    type="button"
                    onClick={() => setDailyMinutes(opt.minutes)}
                    aria-pressed={active}
                    className={`p-3 rounded-xl border text-right transition cursor-pointer ${
                      active
                        ? 'border-[var(--primary)] bg-[var(--primary)]/10 font-semibold'
                        : 'border-[var(--border)] hover:bg-[var(--surface-muted)]'
                    }`}
                  >
                    <p className="text-sm font-bold">{opt.label}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button size="lg" onClick={() => setStep(2)}>
              <span>التالي: اختبار تحديد المستوى السريع</span>
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card className="p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <Badge tone="primary">
                سؤال {qIndex + 1} من {PLACEMENT_QUESTIONS.length} · مستوى {currentQ.level}
              </Badge>
              <h1 className="text-lg sm:text-xl font-bold mt-2">{currentQ.promptAr}</h1>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text)] inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>رجوع</span>
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]">
            <EnText className="text-sm sm:text-base font-medium">{currentQ.promptEn}</EnText>
          </div>

          <div className="space-y-2.5">
            {currentQ.options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleAnswer(idx)}
                className="w-full text-left p-4 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 hover:border-[var(--primary)] hover:bg-[var(--primary)]/6 transition cursor-pointer flex items-center justify-between gap-3"
              >
                <EnText className="text-sm font-medium">{opt}</EnText>
                <span className="text-xs text-[var(--text-muted)] shrink-0">اختيار</span>
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-muted)]">
              عارف مستواك بالفعل؟ تقدر تختاره مباشرة:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CEFR_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => skipTestWithLevel(lvl)}
                  className="px-3 py-1 rounded-lg border border-[var(--border)] text-xs font-en font-semibold hover:border-[var(--primary)] cursor-pointer"
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card className="p-6 space-y-6">
          <div className="space-y-2">
            <Badge tone="emerald">
              <Sparkles className="w-3.5 h-3.5" />
              <span>خطتك الشخصية جاهزة!</span>
            </Badge>
            <h1 className="text-2xl font-bold">مستواك المبدئي: {CEFR_LABELS_AR[manualLevel]}</h1>
            {placementResult ? (
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                نتيجتك في الاختبار: <strong>{placementResult.totalScore}</strong> من{' '}
                {placementResult.maxScore}. {placementResult.summaryAr}
              </p>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">
                اخترت البدء من مستوى {CEFR_LABELS_AR[manualLevel]}. تقدر تبدّل المستوى جوه أي موقف في أي وقت.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--text-muted)]">
              لو حابب تعدّل مستوى البداية قبل الحفظ:
            </p>
            <div className="flex flex-wrap gap-2">
              {CEFR_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setManualLevel(lvl)}
                  className={`px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                    manualLevel === lvl
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                      : 'border-[var(--border)] hover:bg-[var(--surface-muted)]'
                  }`}
                >
                  {CEFR_LABELS_AR[lvl]}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--surface-muted)]/70 border border-[var(--border)] space-y-2 text-sm">
            <p>
              <strong>خطة يومك:</strong> {dailyMinutes} دقيقة يوميًا
            </p>
            <p>
              <strong>مساراتك المختارة:</strong>{' '}
              {selectedGoals.map((g) => LEARNING_GOALS_META[g].labelAr).join(' · ')}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3">
            <Button variant="outline" onClick={() => setStep(1)}>
              <ArrowRight className="w-4 h-4" />
              <span>تعديل الاختيارات</span>
            </Button>
            <Button size="lg" disabled={saving} onClick={() => void finishOnboarding()}>
              <span>{saving ? 'جاري الحفظ...' : 'ادخل مساحتي اليوم'}</span>
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
