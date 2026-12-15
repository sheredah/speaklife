'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  FileText,
  Layers,
  Mic,
  Search,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_SENTENCES, ALL_SITUATIONS, ALL_VOCABULARY, CONTENT_REPORT } from '@/content/registry';
import { searchIntentOffline } from '@/engines/search-intent';
import { useAudio } from '@/components/audio/AudioProvider';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { EnText } from '@/components/ui/EnText';

const PILLARS = [
  {
    titleEn: 'Learn',
    titleAr: 'اتعلّم بالسياق',
    descAr: 'كلمات مصنفة A1–B2 بالمشهد البصري والنطق الأمريكي والبريطاني والأخطاء الشائعة للمصريين.',
    icon: BookOpen,
    tone: 'primary' as const,
  },
  {
    titleEn: 'Experience',
    titleAr: 'عيش الموقف',
    descAr: 'نفس الموقف من A1 لـ B2: حوار طبيعي، مبدّل الرسمية، وتدريب حواري متشعب.',
    icon: Compass,
    tone: 'emerald' as const,
  },
  {
    titleEn: 'Practice',
    titleAr: 'تدرّب بصوتك وبنصك',
    descAr: 'قارئ نصوص تفاعلي، تسجيل صوتك لمقارنته بالأصلي، ومشغل صوتي مستمر.',
    icon: Mic,
    tone: 'amber' as const,
  },
  {
    titleEn: 'Master',
    titleAr: 'ثبّت اللي اتعلمته',
    descAr: 'مكتبتك الشخصية بتحفظ كل كلمة وجملة بسياقها الأصلي مع تتبع نقاط الضعف.',
    icon: Layers,
    tone: 'rose' as const,
  },
];

export default function LandingPage() {
  const [previewQuery, setPreviewQuery] = useState('خلصت المهمة ومستني مراجعة');
  const { playTrack } = useAudio();

  const previewHits = useMemo(
    () =>
      searchIntentOffline({
        query: previewQuery,
        sentences: ALL_SENTENCES,
        situations: ALL_SITUATIONS,
        vocabulary: ALL_VOCABULARY,
      }).sentences.slice(0, 2),
    [previewQuery]
  );

  return (
    <div className="space-y-12 py-4">
      {/* Hero */}
      <section className="grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <Badge tone="primary">
            <Sparkles className="w-3.5 h-3.5" />
            <span>منصة تعلم شخصية من A1 إلى B2 — بدون تسجيل إجباري</span>
          </Badge>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight">
            اتعلّم الإنجليزي عشان{' '}
            <span className="text-[var(--primary)]">تستخدمه في حياتك وشغلك</span>، مش عشان تحفظ قوائم كلمات
          </h1>

          <p className="text-base sm:text-lg text-[var(--text-muted)] leading-relaxed max-w-2xl">
            <EnText className="font-semibold text-[var(--text)]">SpeakLife</EnText> بتاخدك من فهم الكلمة
            في سياقها، لاستخدامها في جملة طبيعية، للتدريب جوه موقف حقيقي مع مديرك أو في الإنترفيو أو
            في شغلك في الـ IT والشبكات والأمان.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] text-white font-semibold text-sm sm:text-base hover:bg-[var(--primary-hover)] transition shadow-sm"
            >
              <span>ابدأ اختبار تحديد المستوى</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <Link
              href="/situations/talking-to-manager-about-problem"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] font-medium text-sm sm:text-base transition"
            >
              <span>جرّب موقف فورًا بدون تسجيل</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[var(--text-muted)]">
            <span>✓ {CONTENT_REPORT.vocabulary.approved} كلمة أساسية مراجعة</span>
            <span>✓ {CONTENT_REPORT.situations.approved} موقف عملي وحياتي</span>
            <span>✓ {CONTENT_REPORT.sentences.approved} جملة وتعبير بالعامية المصرية</span>
            <Link href="/quality" className="text-[var(--primary)] hover:underline inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>تقرير الجودة والشفافية</span>
            </Link>
          </div>
        </div>

        {/* Live What Should I Say Preview */}
        <div className="lg:col-span-5">
          <Card className="p-5 space-y-4 border-2 border-[var(--primary)]/20">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold">جرّب «أقول إيه هنا؟» دلوقتي</h2>
                <p className="text-xs text-[var(--text-muted)]">اكتب بالمصري اللي عاوز تقوله</p>
              </div>
              <Badge tone="emerald">يشتغل أوفلاين</Badge>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={previewQuery}
                onChange={(e) => setPreviewQuery(e.target.value)}
                aria-label="ابحث عما تريد قوله"
                placeholder="مثال: هتأخر نص ساعة / الطابعة مش شغالة"
                className="w-full pr-9 pl-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['خلصت المهمة ومستني مراجعة', 'هتأخر نص ساعة', 'الطابعة مش شغالة', 'معرفش الإجابة'].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setPreviewQuery(q)}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-[var(--surface-muted)] hover:text-[var(--primary)] cursor-pointer transition"
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {previewHits.map((hit) => (
                <div
                  key={hit.id}
                  className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <EnText className="text-sm font-bold text-[var(--text)]">{hit.natural}</EnText>
                    <button
                      type="button"
                      onClick={() =>
                        playTrack({
                          id: hit.id,
                          title: hit.natural,
                          subtitle: hit.arabicMeaning,
                          textEn: hit.natural,
                          sourceType: 'sentence',
                        })
                      }
                      aria-label="استمع للنطق"
                      className="p-1.5 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                    </button>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">{hit.arabicMeaning}</p>
                  <div className="text-[11px] text-[var(--text-muted)] pt-1 border-t border-[var(--border)]">
                    <strong className="text-[var(--primary)]">رسمي:</strong>{' '}
                    <EnText>{hit.formal}</EnText>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      {/* 4 Pillars */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold">رحلة تعلم كاملة في مكان واحد</h2>
          <p className="text-sm text-[var(--text-muted)]">
            4 خطوات بتحول الكلمة من معلومة نظرية لاستخدام فعلي بثقة في حياتك.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <Card key={p.titleEn} className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[var(--surface-muted)] flex items-center justify-center text-[var(--primary)]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <Badge tone={p.tone}>
                    <EnText>{p.titleEn}</EnText>
                  </Badge>
                </div>
                <h3 className="text-base font-bold">{p.titleAr}</h3>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">{p.descAr}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Direct Explore Strip */}
      <section className="grid sm:grid-cols-3 gap-4">
        <Link href="/situations" className="block">
          <Card className="p-5 hover:border-[var(--primary)] transition h-full space-y-2">
            <Compass className="w-5 h-5 text-[var(--primary)]" />
            <h3 className="font-bold">تصفح مكتبة المواقف</h3>
            <p className="text-xs text-[var(--text-muted)]">
              أول 12 موقف مكتملين بجميع المستويات A1–B2 + مواقف مهنية متخصصة.
            </p>
          </Card>
        </Link>
        <Link href="/reader" className="block">
          <Card className="p-5 hover:border-[var(--primary)] transition h-full space-y-2">
            <FileText className="w-5 h-5 text-[var(--emerald)]" />
            <h3 className="font-bold">القارئ التفاعلي للنصوص</h3>
            <p className="text-xs text-[var(--text-muted)]">
              الزق أي نص إنجليزي، واضغط على أي كلمة لمعناها ونطقها وحفظها بسياقها.
            </p>
          </Card>
        </Link>
        <Link href="/dashboard" className="block">
          <Card className="p-5 hover:border-[var(--primary)] transition h-full space-y-2">
            <Sparkles className="w-5 h-5 text-[var(--amber)]" />
            <h3 className="font-bold">ادخل مساحتك اليومية</h3>
            <p className="text-xs text-[var(--text-muted)]">
              خطة هادية على قد وقتك (5–30 دقيقة) وتحدي 60 ثانية ومكتبتك الخاصة.
            </p>
          </Card>
        </Link>
      </section>
    </div>
  );
}
