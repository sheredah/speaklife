'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Layers,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  ALL_EXPRESSIONS,
  ALL_VOCABULARY,
  CONTENT_REPORT,
  VOCAB_TOPICS,
  getTopicStats,
} from '@/content/registry';
import type { ExpressionKind } from '@/content/schema/expressions.schema';
import type { VocabTopicId } from '@/content/schema/topics';
import { CEFR_LEVELS, LEARNING_GOALS_META, type CefrLevel, type LearningGoal } from '@/content/schema/types';
import { useAudio } from '@/components/audio/AudioProvider';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { EnText } from '@/components/ui/EnText';
import { WordVisual } from '@/components/vocab/WordVisual';
import { emitStorageSync, useSavedItems } from '@/storage/hooks';
import { saveItemToLibrary } from '@/storage/repositories';

type VocabTab = 'topics' | 'core' | ExpressionKind;

const TOPIC_STATS = getTopicStats();

const TAB_LIST: { id: VocabTab; label: string; count: number }[] = [
  { id: 'topics', label: 'المواضيع الحياتية', count: TOPIC_STATS.length },
  { id: 'core', label: 'كل الكلمات', count: ALL_VOCABULARY.length },
  { id: 'phrasal_verb', label: 'Phrasal Verbs', count: CONTENT_REPORT.expressions.byKind.phrasal_verb.approved },
  { id: 'collocation', label: 'Collocations', count: CONTENT_REPORT.expressions.byKind.collocation.approved },
  { id: 'idiom', label: 'Idioms', count: CONTENT_REPORT.expressions.byKind.idiom.approved },
  { id: 'chunk', label: 'Conversation Chunks', count: CONTENT_REPORT.expressions.byKind.chunk.approved },
];

export default function VocabularyPage() {
  const [activeTab, setActiveTab] = useState<VocabTab>('topics');
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | 'b1_b2' | CefrLevel>('all');
  const [topicFilter, setTopicFilter] = useState<'all' | VocabTopicId>('all');
  const [trackFilter, setTrackFilter] = useState<'all' | LearningGoal>('all');
  const [visibleLimit, setVisibleLimit] = useState(24);
  const [notice, setNotice] = useState<string | null>(null);

  const { playTrack } = useAudio();
  const { items: savedItems } = useSavedItems();

  const savedTexts = useMemo(
    () => new Set(savedItems.map((i) => i.textEn.trim().toLowerCase())),
    [savedItems]
  );

  const filteredTopics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOPIC_STATS.filter((item) => {
      if (trackFilter !== 'all' && !item.topic.defaultTracks.includes(trackFilter)) return false;
      if (!q) return true;
      return (
        item.topic.titleAr.toLowerCase().includes(q) ||
        item.topic.titleEn.toLowerCase().includes(q) ||
        item.topic.descAr.toLowerCase().includes(q) ||
        item.topic.playlistCoverageAr.toLowerCase().includes(q)
      );
    });
  }, [search, trackFilter]);

  const filteredVocab = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_VOCABULARY.filter((v) => {
      if (levelFilter === 'b1_b2' && v.cefr !== 'B1' && v.cefr !== 'B2') return false;
      if (levelFilter !== 'all' && levelFilter !== 'b1_b2' && v.cefr !== levelFilter) return false;
      if (topicFilter !== 'all' && !v.topics.includes(topicFilter)) return false;
      if (trackFilter !== 'all' && !v.tracks.includes(trackFilter)) return false;
      if (!q) return true;
      return (
        v.headword.toLowerCase().includes(q) ||
        v.arabicEgyptian.toLowerCase().includes(q) ||
        v.example.en.toLowerCase().includes(q)
      );
    });
  }, [search, levelFilter, topicFilter, trackFilter]);

  const filteredExpressions = useMemo(() => {
    if (activeTab === 'core' || activeTab === 'topics') return [];
    const q = search.trim().toLowerCase();
    return ALL_EXPRESSIONS.filter((e) => {
      if (e.kind !== activeTab) return false;
      if (levelFilter === 'b1_b2' && e.cefr !== 'B1' && e.cefr !== 'B2') return false;
      if (levelFilter !== 'all' && levelFilter !== 'b1_b2' && e.cefr !== levelFilter) return false;
      if (trackFilter !== 'all' && !e.tracks.includes(trackFilter)) return false;
      if (!q) return true;
      return (
        e.expression.toLowerCase().includes(q) ||
        e.arabicEgyptian.toLowerCase().includes(q) ||
        e.exampleEn.toLowerCase().includes(q)
      );
    });
  }, [activeTab, search, levelFilter, trackFilter]);

  async function saveWordQuick(v: (typeof ALL_VOCABULARY)[number]) {
    await saveItemToLibrary({
      type: 'word',
      refId: v.id,
      textEn: v.headword,
      textAr: v.arabicEgyptian,
      cefr: v.cefr,
      ipa: v.ipa,
      contextSentenceEn: v.example.en,
      contextSentenceAr: v.example.ar,
      sourceType: 'vocabulary',
      sourceTitle: 'أكاديمية الكلمات',
      sourceUrl: `/vocabulary/${v.lemma}`,
      tags: [v.cefr, v.pos, ...v.topics],
    });
    emitStorageSync();
    setNotice(`تم حفظ "${v.headword}" بسياقها في مكتبتك!`);
  }

  async function saveExpressionQuick(e: (typeof ALL_EXPRESSIONS)[number]) {
    await saveItemToLibrary({
      type: 'expression',
      refId: e.id,
      textEn: e.expression,
      textAr: e.arabicEgyptian,
      cefr: e.cefr,
      contextSentenceEn: e.exampleEn,
      contextSentenceAr: e.exampleAr,
      sourceType: 'vocabulary',
      sourceTitle: `مكتبة ${e.kind}`,
      sourceUrl: '/vocabulary',
      tags: [e.kind, e.cefr],
    });
    emitStorageSync();
    setNotice(`تم حفظ "${e.expression}" في مكتبتك!`);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-[var(--primary)]" />
            <span>أكاديمية الكلمات والمواضيع الحياتية</span>
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary">{ALL_VOCABULARY.length} كلمة أساسية فريدة</Badge>
            <Badge tone="emerald">{CONTENT_REPORT.vocabulary.b1b2Count} كلمة متوسط ومتقدم (B1–B2)</Badge>
          </div>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          الكلمات متقسمة على <strong>20 موضوعًا واقعيًا</strong> من حياتك اليومية والشغل والتقنية — كل كلمة بمشهد بصري ونطق US/UK وأمثلة حقيقية بدون تكرار تصريفات.
        </p>
      </div>

      {/* Library Tabs */}
      <div className="flex flex-wrap gap-2">
        {TAB_LIST.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setActiveTab(t.id);
              setVisibleLimit(24);
            }}
            aria-pressed={activeTab === t.id}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer inline-flex items-center gap-2 ${
              activeTab === t.id
                ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                : 'bg-[var(--surface)] border-[var(--border)] hover:bg-[var(--surface-muted)]'
            }`}
          >
            <span>{t.label}</span>
            <span className="text-[11px] opacity-80">({t.count})</span>
          </button>
        ))}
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
              placeholder={activeTab === 'topics' ? 'ابحث عن موضوع (مطعم، سفر، شغل)...' : 'ابحث بالإنجليزي أو بالمصري...'}
              className="w-full pr-9 pl-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </div>

          {activeTab !== 'topics' && (
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as 'all' | 'b1_b2' | CefrLevel)}
              aria-label="فلتر المستوى"
              className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
            >
              <option value="all">كل المستويات (A1–B2)</option>
              <option value="b1_b2">متوسط ومتقدم فقط (B1–B2)</option>
              {CEFR_LEVELS.map((l) => (
                <option key={l} value={l}>
                  مستوى {l}
                </option>
              ))}
            </select>
          )}

          {activeTab === 'core' && (
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value as 'all' | VocabTopicId)}
              aria-label="فلتر الموضوع"
              className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
            >
              <option value="all">كل المواضيع (20 موضوع)</option>
              {VOCAB_TOPICS.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {tp.titleAr}
                </option>
              ))}
            </select>
          )}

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
        </div>

        {activeTab !== 'topics' && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setLevelFilter(levelFilter === 'b1_b2' ? 'all' : 'b1_b2')}
              aria-pressed={levelFilter === 'b1_b2'}
              className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer transition inline-flex items-center gap-1.5 ${
                levelFilter === 'b1_b2'
                  ? 'bg-[var(--emerald)] text-white border-[var(--emerald)]'
                  : 'bg-[var(--surface-muted)] text-[var(--text)] border-[var(--border)] hover:border-[var(--primary)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>تحدي المتوسط والمتقدم (B1–B2 فقط)</span>
            </button>
            <span className="text-xs text-[var(--text-muted)]">
              {activeTab === 'core'
                ? `يظهر الآن ${filteredVocab.length} كلمة`
                : `يظهر الآن ${filteredExpressions.length} تعبير`}
            </span>
          </div>
        )}
      </Card>

      {notice && (
        <div className="p-3 rounded-xl bg-[var(--emerald-soft)] text-[var(--emerald)] text-xs sm:text-sm font-medium">
          {notice}
        </div>
      )}

      {/* Topics Grid (20 curated topics) */}
      {activeTab === 'topics' ? (
        filteredTopics.length === 0 ? (
          <EmptyState
            title="مفيش موضوع مطابق لبحثك"
            description="جرّب تمسح كلمة البحث عشان تشوف كل المواضيع الـ 20."
            action={<Button onClick={() => { setSearch(''); setTrackFilter('all'); }}>عرض كل المواضيع</Button>}
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTopics.map(({ topic, total, b1b2Count, previewWords }) => (
              <Link key={topic.id} href={`/vocabulary/topics/${topic.id}`} className="group">
                <Card className="p-5 h-full flex flex-col justify-between gap-4 hover:border-[var(--primary)] transition">
                  <div className="space-y-3">
                    <WordVisual
                      visual={{
                        kind: 'concept',
                        palette: topic.palette,
                        icon: topic.icon,
                        sceneAr: topic.descAr,
                      }}
                      headword={topic.titleEn}
                      compact
                    />
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-bold text-base group-hover:text-[var(--primary)] transition">
                          {topic.titleAr}
                        </h2>
                        <EnText className="text-xs text-[var(--text-muted)] block">
                          {topic.titleEn}
                        </EnText>
                      </div>
                      <Badge tone="primary">{total} كلمة</Badge>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                      <Layers className="w-3.5 h-3.5 inline ml-1 text-[var(--primary)]" />
                      يغطي: <EnText className="inline">{topic.playlistCoverageAr}</EnText>
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-2 border-t border-[var(--border)]">
                    <div className="flex flex-wrap gap-1.5" dir="ltr">
                      {previewWords.map((w) => (
                        <span
                          key={w}
                          className="text-[11px] font-en px-2 py-0.5 rounded-md bg-[var(--surface-muted)] border border-[var(--border)]"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <Badge tone="emerald">{b1b2Count} كلمة B1–B2</Badge>
                      <span className="font-semibold text-[var(--primary)] inline-flex items-center gap-1">
                        افتح كلمات الموضوع
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )
      ) : activeTab === 'core' ? (
        filteredVocab.length === 0 ? (
          <EmptyState
            title="مفيش كلمات مطابقة للبحث ده"
            description="جرّب تمسح الفلاتر أو تدور بكلمة تانية."
            action={
              <Button
                onClick={() => {
                  setSearch('');
                  setLevelFilter('all');
                  setTopicFilter('all');
                  setTrackFilter('all');
                }}
              >
                إعادة ضبط البحث
              </Button>
            }
            backHref="/dashboard"
            backLabel="رجوع للرئيسية"
          />
        ) : (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredVocab.slice(0, visibleLimit).map((v) => {
                const isSaved = savedTexts.has(v.headword.toLowerCase());
                return (
                  <Card key={v.id} className="p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-3">
                      <WordVisual visual={v.visual} headword={v.headword} compact />

                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              href={`/vocabulary/${v.lemma}`}
                              className="font-en text-lg font-bold hover:text-[var(--primary)]"
                            >
                              {v.headword}
                            </Link>
                            <Badge tone="primary">{v.cefr}</Badge>
                            <Badge>{v.pos}</Badge>
                          </div>
                          <EnText mono className="text-xs text-[var(--text-muted)] block mt-0.5">
                            {v.ipa}
                          </EnText>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-label={`استمع لكلمة ${v.headword}`}
                            onClick={() =>
                              playTrack({
                                id: v.id,
                                title: v.headword,
                                subtitle: v.arabicEgyptian,
                                textEn: v.headword,
                                sourceType: 'word',
                              })
                            }
                            className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer"
                          >
                            <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                          </button>
                          <button
                            type="button"
                            aria-label={`حفظ ${v.headword}`}
                            onClick={() => void saveWordQuick(v)}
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

                      <p className="text-sm font-semibold">{v.arabicEgyptian}</p>
                      <div className="p-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
                        <EnText className="text-xs font-medium block">{v.example.en}</EnText>
                        <p className="text-[11px] text-[var(--text-muted)]">{v.example.ar}</p>
                      </div>
                    </div>

                    <Link
                      href={`/vocabulary/${v.lemma}`}
                      className="text-xs font-semibold text-[var(--primary)] hover:underline pt-1"
                    >
                      افتح درس الكلمة الكامل ←
                    </Link>
                  </Card>
                );
              })}
            </div>

            {filteredVocab.length > visibleLimit && (
              <div className="flex justify-center pt-2">
                <Button variant="outline" onClick={() => setVisibleLimit((n) => n + 24)}>
                  عرض المزيد ({filteredVocab.length - visibleLimit} كلمة متبقية)
                </Button>
              </div>
            )}
          </div>
        )
      ) : filteredExpressions.length === 0 ? (
        <EmptyState
          title="مفيش تعبيرات مطابقة"
          description="جرّب تغير الفلتر أو البحث."
          action={<Button onClick={() => setSearch('')}>مسح البحث</Button>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {filteredExpressions.map((e) => {
            const isSaved = savedTexts.has(e.expression.toLowerCase());
            return (
              <Card key={e.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <EnText className="text-base font-bold">{e.expression}</EnText>
                      <Badge tone="primary">{e.cefr}</Badge>
                      <Badge>{e.register}</Badge>
                    </div>
                    <p className="text-sm font-semibold mt-1">{e.arabicEgyptian}</p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-label={`نطق ${e.expression}`}
                      onClick={() =>
                        playTrack({
                          id: e.id,
                          title: e.expression,
                          subtitle: e.arabicEgyptian,
                          textEn: e.exampleEn,
                          sourceType: 'sentence',
                        })
                      }
                      className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                    </button>
                    <button
                      type="button"
                      aria-label={`حفظ ${e.expression}`}
                      onClick={() => void saveExpressionQuick(e)}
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
                <p className="text-xs text-[var(--text-muted)]">{e.usageAr}</p>
                <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
                  <EnText className="text-xs font-medium block">{e.exampleEn}</EnText>
                  <p className="text-[11px] text-[var(--text-muted)]">{e.exampleAr}</p>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
