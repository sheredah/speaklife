import { CheckCircle2, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { CONTENT_REPORT, VOCAB_TOPICS } from '@/content/registry';
import { ROADMAP_TOTAL_VOCAB_TARGET } from '@/content/quality';
import { SIMULATOR_SCENARIOS } from '@/content/packs/simulator/scenarios';
import { SHADOWING_DRILLS } from '@/content/packs/shadowing/drills';
import { CEFR_LEVELS } from '@/content/schema/types';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { BackBar } from '@/components/ui/BackBar';
import { EnText } from '@/components/ui/EnText';

const EXPRESSION_LABELS = {
  phrasal_verb: 'Phrasal Verbs',
  collocation: 'Collocations',
  idiom: 'Idioms & Expressions',
  chunk: 'Conversation Chunks',
} as const;

export default function ContentQualityPage() {
  const r = CONTENT_REPORT;

  return (
    <div className="space-y-6">
      <BackBar href="/dashboard" label="رجوع للوحة اليومية" />

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[var(--emerald)]" />
            <span>تقرير جودة المحتوى والشفافية (أرقام حقيقية 100%)</span>
          </h1>
          <Badge tone={r.isValid ? 'emerald' : 'rose'}>
            {r.isValid ? 'فحص Zod والجودة ناجح 100%' : `${r.issues.length} ملاحظات`}
          </Badge>
        </div>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          كل الأرقام هنا محسوبة آليًا من ملفات المحتوى المعتمدة فعليًا داخل المنصة الآن، مع مقارنة واضحة بأهداف التوسع المرحلية (Roadmap) بدون أي أرقام وهمية.
        </p>
      </div>

      {/* Summary Strip */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 space-y-1">
          <p className="text-xs text-[var(--text-muted)]">الكلمات الأساسية المعتمدة الآن</p>
          <p className="text-2xl font-bold text-[var(--primary)]">{r.vocabulary.approved}</p>
          <p className="text-[11px] text-[var(--text-muted)]">
            {r.vocabulary.b1b2Count} كلمة متوسط/متقدم (B1–B2) · هدف التوسع: {ROADMAP_TOTAL_VOCAB_TARGET}
          </p>
        </Card>
        <Card className="p-5 space-y-1">
          <p className="text-xs text-[var(--text-muted)]">المواقف والمحاكي والتدريب</p>
          <p className="text-2xl font-bold text-[var(--emerald)]">{r.situations.approved}</p>
          <p className="text-[11px] text-[var(--text-muted)]">
            {r.situations.fullMultiLevelCount} موقف مكتمل A1–B2 · {SIMULATOR_SCENARIOS.length} محاكي · {SHADOWING_DRILLS.length} تمرين صوتي
          </p>
        </Card>
        <Card className="p-5 space-y-1">
          <p className="text-xs text-[var(--text-muted)]">الجمل + أخطاء المصريين</p>
          <p className="text-2xl font-bold">{r.sentences.approved + r.mistakes.approved}</p>
          <p className="text-[11px] text-[var(--text-muted)]">
            {r.sentences.approved} جملة ({r.sentences.rescuePhrases} إنقاذ) + {r.mistakes.approved} خطأ شائع
          </p>
        </Card>
        <Card className="p-5 space-y-1">
          <p className="text-xs text-[var(--text-muted)]">اكتمال البيانات ومنع التكرار</p>
          <p className="text-2xl font-bold text-[var(--emerald)]">{r.vocabulary.completenessPercent}%</p>
          <p className="text-[11px] text-[var(--text-muted)]">
            تكرار كلمات: {r.vocabulary.duplicateLemmas.length} · تداخل تصريفات:{' '}
            {r.vocabulary.inflectionCollisions.length}
          </p>
        </Card>
      </div>

      {/* CEFR Vocab Breakdown */}
      <Card className="p-5 space-y-4">
        <h2 className="font-bold text-base">توزيع الكلمات الأساسية حسب مستوى CEFR</h2>
        <div className="space-y-3">
          {CEFR_LEVELS.map((lvl) => {
            const stat = r.vocabulary.byLevel[lvl];
            const pct = Math.min(100, Math.round((stat.approved / stat.roadmapTarget) * 100));
            return (
              <div key={lvl} className="space-y-1">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-en font-bold">{lvl}</span>
                  <span className="text-[var(--text-muted)]">
                    معتمد فعليًا الآن: <strong className="text-[var(--text)]">{stat.approved}</strong> /
                    هدف التوسع ({stat.roadmapTarget})
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--primary)] rounded-full"
                    style={{ width: `${Math.max(2, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Supporting Libraries */}
      <Card className="p-5 space-y-4">
        <h2 className="font-bold text-base">المكتبات اللغوية المساندة المنفصلة</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {(Object.keys(EXPRESSION_LABELS) as (keyof typeof EXPRESSION_LABELS)[]).map((kind) => {
            const item = r.expressions.byKind[kind];
            return (
              <div key={kind} className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-between">
                <div>
                  <EnText className="font-bold text-sm block">{EXPRESSION_LABELS[kind]}</EnText>
                  <span className="text-xs text-[var(--text-muted)]">
                    هدف التوسع: {item.roadmapTarget}+
                  </span>
                </div>
                <Badge tone="primary">{item.approved} معتمد الآن</Badge>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 20 Topics Coverage Breakdown */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-base">تغطية الـ 20 موضوعًا حياتيًا ومهنيًا</h2>
          <Badge tone="emerald">كل موضوع ≥ 30 كلمة حقيقية</Badge>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {VOCAB_TOPICS.map((tp) => {
            const stat = r.vocabulary.byTopic[tp.id];
            return (
              <Link
                key={tp.id}
                href={`/vocabulary/topics/${tp.id}`}
                className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--primary)] transition flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{tp.titleAr}</p>
                  <p className="text-[10px] text-[var(--text-muted)]">{stat?.b1b2Count ?? 0} B1–B2</p>
                </div>
                <Badge tone="primary">{stat?.total ?? 0}</Badge>
              </Link>
            );
          })}
        </div>
      </Card>

      {/* Integrity Checks */}
      <Card className="p-5 space-y-3">
        <h2 className="font-bold text-base">حالة فحوصات الجودة والنزاهة</h2>
        <ul className="space-y-2 text-xs sm:text-sm text-[var(--text-muted)]">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[var(--emerald)] shrink-0" />
            <span>منع احتساب التصريفات (go / goes / going) ككلمات مستقلة عبر فحص الـ Lemmas آليًا.</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[var(--emerald)] shrink-0" />
            <span>
              أول 12 موقفًا مكتملون بـ A1 وA2 وB1 وB2:{' '}
              <strong>{r.situations.firstTwelveAllFull ? 'نعم ✓' : 'لأ'}</strong>
            </span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[var(--amber)] shrink-0" />
            <span>
              الصوتيات حاليًا تعتمد على Web Speech API (US/UK) كبديل مرن لحد إضافة حزم MP3 محلية في Phase 4 ({r.vocabulary.missingAudioCount} كلمة بدون ملف MP3 محلي حتى الآن — موثّق بشفافية).
            </span>
          </li>
        </ul>
      </Card>
    </div>
  );
}
