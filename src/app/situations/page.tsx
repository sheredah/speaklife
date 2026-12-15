'use client';

import Link from 'next/link';
import { CheckCircle2, Compass, Search, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_SITUATIONS } from '@/content/registry';
import {
  SITUATION_CATEGORY_LABELS,
  type SituationCategory,
} from '@/content/schema/situation.schema';
import { CEFR_LEVELS, LEARNING_GOALS_META, type CefrLevel, type LearningGoal } from '@/content/schema/types';
import { useLearningSnapshot } from '@/storage/hooks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { EnText } from '@/components/ui/EnText';

export default function SituationsPage() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | SituationCategory>('all');
  const [selectedTrack, setSelectedTrack] = useState<'all' | LearningGoal>('all');
  const [selectedLevel, setSelectedLevel] = useState<'all' | CefrLevel>('all');
  const [onlyFullMultiLevel, setOnlyFullMultiLevel] = useState(false);

  const { situationsProgress } = useLearningSnapshot();
  const progressMap = useMemo(
    () => new Map(situationsProgress.map((p) => [p.slug, p])),
    [situationsProgress]
  );

  const categoriesPresent = useMemo(
    () => Array.from(new Set(ALL_SITUATIONS.map((s) => s.category))),
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_SITUATIONS.filter((s) => {
      if (selectedCategory !== 'all' && s.category !== selectedCategory) return false;
      if (selectedTrack !== 'all' && !s.tracks.includes(selectedTrack)) return false;
      if (selectedLevel !== 'all' && !s.availableLevels.includes(selectedLevel)) return false;
      if (onlyFullMultiLevel && !s.isFullMultiLevel) return false;
      if (!q) return true;
      return (
        s.titleAr.toLowerCase().includes(q) ||
        s.titleEn.toLowerCase().includes(q) ||
        s.overviewAr.toLowerCase().includes(q)
      );
    });
  }, [search, selectedCategory, selectedTrack, selectedLevel, onlyFullMultiLevel]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Compass className="w-6 h-6 text-[var(--primary)]" />
            <span>مكتبة مواقف الحياة والعمل</span>
          </h1>
          <Badge tone="primary">{ALL_SITUATIONS.length} موقف متاح الآن</Badge>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          اختار الموقف اللي عاوز تتجهزله — أول 12 موقف مكتملين بجميع المستويات A1 إلى B2 بنفس الموقف.
        </p>
      </div>

      {/* Filters */}
      <Card className="p-4 space-y-3">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث عن موقف..."
              className="w-full pr-9 pl-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </div>

          <select
            value={selectedTrack}
            onChange={(e) => setSelectedTrack(e.target.value as 'all' | LearningGoal)}
            aria-label="فلتر المسار"
            className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
          >
            <option value="all">كل المسارات المهنية والحياتية</option>
            {(Object.keys(LEARNING_GOALS_META) as LearningGoal[]).map((g) => (
              <option key={g} value={g}>
                {LEARNING_GOALS_META[g].labelAr}
              </option>
            ))}
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as 'all' | SituationCategory)}
            aria-label="فلتر التصنيف"
            className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
          >
            <option value="all">كل التصنيفات</option>
            {categoriesPresent.map((cat) => (
              <option key={cat} value={cat}>
                {SITUATION_CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>

          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value as 'all' | CefrLevel)}
            aria-label="فلتر المستوى"
            className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
          >
            <option value="all">كل المستويات (A1–B2)</option>
            {CEFR_LEVELS.map((l) => (
              <option key={l} value={l}>
                مستوى {l}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => setOnlyFullMultiLevel((v) => !v)}
            aria-pressed={onlyFullMultiLevel}
            className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border cursor-pointer transition ${
              onlyFullMultiLevel
                ? 'border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)] font-semibold'
                : 'border-[var(--border)] text-[var(--text-muted)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>اعرض المواقف المكتملة A1–B2 فقط</span>
          </button>
          <span className="text-xs text-[var(--text-muted)]">النتائج: {filtered.length} موقف</span>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Compass className="w-6 h-6" />}
          title="مفيش مواقف مطابقة للبحث ده"
          description="جرّب تمسح الفلاتر أو تبحث بكلمة أبسط."
          action={
            <Button
              onClick={() => {
                setSearch('');
                setSelectedCategory('all');
                setSelectedTrack('all');
                setSelectedLevel('all');
                setOnlyFullMultiLevel(false);
              }}
            >
              إعادة ضبط الفلاتر
            </Button>
          }
          backHref="/dashboard"
          backLabel="رجوع للرئيسية"
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((sit) => {
            const prog = progressMap.get(sit.slug);
            const completedCount = prog?.completedLevels.length ?? 0;
            return (
              <Link key={sit.slug} href={`/situations/${sit.slug}`} className="block h-full">
                <Card className="p-5 h-full flex flex-col justify-between gap-4 hover:border-[var(--primary)] transition">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <Badge>{SITUATION_CATEGORY_LABELS[sit.category]}</Badge>
                      {sit.isFullMultiLevel ? (
                        <Badge tone="emerald">A1–B2 مكتمل</Badge>
                      ) : (
                        <Badge tone="neutral">{sit.availableLevels.join(' · ')}</Badge>
                      )}
                    </div>

                    <div>
                      <h2 className="font-bold text-base leading-snug">{sit.titleAr}</h2>
                      <EnText className="text-xs text-[var(--primary)] font-medium block mt-0.5">
                        {sit.titleEn}
                      </EnText>
                    </div>

                    <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-2">
                      {sit.overviewAr}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">
                      {sit.tracks
                        .slice(0, 2)
                        .map((t) => LEARNING_GOALS_META[t].labelEn)
                        .join(' · ')}
                    </span>
                    {completedCount > 0 ? (
                      <span className="inline-flex items-center gap-1 text-[var(--emerald)] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>أنهيت {completedCount}</span>
                      </span>
                    ) : (
                      <span className="text-[var(--primary)] font-semibold">ابدأ الموقف ←</span>
                    )}
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
