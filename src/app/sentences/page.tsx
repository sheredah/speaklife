'use client';

import { Bookmark, BookmarkCheck, LifeBuoy, MessageSquareText, Search, Volume2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_SENTENCES, ALL_SITUATIONS, ALL_VOCABULARY } from '@/content/registry';
import { CEFR_LEVELS, LEARNING_GOALS_META, type CefrLevel, type LearningGoal } from '@/content/schema/types';
import { searchIntentOffline } from '@/engines/search-intent';
import { useAudio } from '@/components/audio/AudioProvider';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { EnText } from '@/components/ui/EnText';
import { emitStorageSync, useSavedItems } from '@/storage/hooks';
import { saveItemToLibrary } from '@/storage/repositories';

export default function SentencesPage() {
  const [tab, setTab] = useState<'all' | 'rescue'>('all');
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | CefrLevel>('all');
  const [trackFilter, setTrackFilter] = useState<'all' | LearningGoal>('all');
  const [notice, setNotice] = useState<string | null>(null);

  const { playTrack } = useAudio();
  const { items: savedItems } = useSavedItems();

  const savedTexts = useMemo(
    () => new Set(savedItems.map((i) => i.textEn.trim().toLowerCase())),
    [savedItems]
  );

  const filtered = useMemo(() => {
    const base =
      query.trim().length > 0
        ? searchIntentOffline({
            query,
            sentences: ALL_SENTENCES,
            situations: ALL_SITUATIONS,
            vocabulary: ALL_VOCABULARY,
          }).sentences
        : ALL_SENTENCES;

    return base.filter((s) => {
      if (tab === 'rescue' && !s.isRescuePhrase) return false;
      if (levelFilter !== 'all' && s.cefr !== levelFilter) return false;
      if (trackFilter !== 'all' && !s.tracks.includes(trackFilter)) return false;
      return true;
    });
  }, [query, tab, levelFilter, trackFilter]);

  async function saveSentence(s: (typeof ALL_SENTENCES)[number]) {
    await saveItemToLibrary({
      type: s.isRescuePhrase ? 'phrase' : 'sentence',
      refId: s.id,
      textEn: s.natural,
      textAr: s.arabicMeaning,
      cefr: s.cefr,
      contextSentenceEn: s.natural,
      contextSentenceAr: s.arabicMeaning,
      sourceType: 'sentences',
      sourceTitle: s.isRescuePhrase ? 'جمل الإنقاذ' : 'مكتبة الجمل',
      sourceUrl: '/sentences',
      tags: [s.category, s.cefr],
    });
    emitStorageSync();
    setNotice(`تم حفظ الجملة في مكتبتك!`);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <MessageSquareText className="w-6 h-6 text-[var(--primary)]" />
            <span>مكتبة الجمل والإنقاذ</span>
          </h1>
          <Badge tone="primary">{ALL_SENTENCES.length} جملة وتعبير عملي</Badge>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          ابحث بالمصري عن اللي عاوز تقوله، وشوف الصياغة الطبيعية والرسمية والودية والرد المتوقع عليها.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('all')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold border cursor-pointer transition ${
            tab === 'all'
              ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
              : 'bg-[var(--surface)] border-[var(--border)]'
          }`}
        >
          كل الجمل ({ALL_SENTENCES.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('rescue')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold border cursor-pointer transition inline-flex items-center gap-1.5 ${
            tab === 'rescue'
              ? 'bg-[var(--amber)] text-white border-[var(--amber)]'
              : 'bg-[var(--surface)] border-[var(--border)]'
          }`}
        >
          <LifeBuoy className="w-4 h-4" />
          <span>جمل الإنقاذ ({ALL_SENTENCES.filter((s) => s.isRescuePhrase).length})</span>
        </button>
      </div>

      <Card className="p-4 grid sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="مثال: عايز أطلب إجازة / مش فاهم السؤال"
            className="w-full pr-9 pl-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
          />
        </div>
        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value as 'all' | CefrLevel)}
          aria-label="فلتر المستوى"
          className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
        >
          <option value="all">كل المستويات</option>
          {CEFR_LEVELS.map((l) => (
            <option key={l} value={l}>
              مستوى {l}
            </option>
          ))}
        </select>
        <select
          value={trackFilter}
          onChange={(e) => setTrackFilter(e.target.value as 'all' | LearningGoal)}
          aria-label="فلتر المسار"
          className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
        >
          <option value="all">كل المسارات</option>
          {(Object.keys(LEARNING_GOALS_META) as LearningGoal[]).map((g) => (
            <option key={g} value={g}>
              {LEARNING_GOALS_META[g].labelAr}
            </option>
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
          title="ملقيناش جمل مطابقة للبحث ده"
          description="جرّب كلمات أبسط أو امسح الفلاتر."
          action={
            <Button
              onClick={() => {
                setQuery('');
                setLevelFilter('all');
                setTrackFilter('all');
              }}
            >
              عرض كل الجمل
            </Button>
          }
          backHref="/dashboard"
          backLabel="رجوع للرئيسية"
        />
      ) : (
        <div className="space-y-4">
          {filtered.slice(0, 30).map((s) => {
            const isSaved = savedTexts.has(s.natural.trim().toLowerCase());
            return (
              <Card key={s.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge tone="primary">{s.cefr}</Badge>
                      {s.isRescuePhrase && <Badge tone="amber">جملة إنقاذ</Badge>}
                      <Badge>{s.category}</Badge>
                    </div>
                    <EnText className="text-base sm:text-lg font-bold block pt-1">
                      {s.natural}
                    </EnText>
                    <p className="text-sm font-medium text-[var(--primary)]">{s.arabicMeaning}</p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label="تشغيل الصوت"
                      onClick={() =>
                        playTrack({
                          id: s.id,
                          title: s.natural,
                          subtitle: s.arabicMeaning,
                          textEn: s.natural,
                          sourceType: 'sentence',
                        })
                      }
                      className="p-2 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                    </button>
                    <Button
                      size="sm"
                      variant={isSaved ? 'emerald' : 'outline'}
                      onClick={() => void saveSentence(s)}
                    >
                      {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                    <span className="font-semibold text-[var(--primary)] block mb-1">
                      رسمي (Formal):
                    </span>
                    <EnText>{s.formal}</EnText>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                    <span className="font-semibold text-[var(--amber)] block mb-1">
                      ودي (Casual):
                    </span>
                    <EnText>{s.casual}</EnText>
                  </div>
                </div>

                <p className="text-xs text-[var(--text-muted)]">{s.usageAr}</p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
