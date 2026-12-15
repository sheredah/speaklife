'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Headphones,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_VOCABULARY, getVocabByTopic } from '@/content/registry';
import { getTopicMeta, type VocabTopicId } from '@/content/schema/topics';
import { CEFR_LEVELS, type CefrLevel } from '@/content/schema/types';
import { useAudio } from '@/components/audio/AudioProvider';
import { BackBar } from '@/components/ui/BackBar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { EnText } from '@/components/ui/EnText';
import { Modal } from '@/components/ui/Modal';
import { WordVisual } from '@/components/vocab/WordVisual';
import { emitStorageSync, useSavedItems } from '@/storage/hooks';
import { recordActivityAndXp, recordWeakness, saveItemToLibrary } from '@/storage/repositories';

export default function TopicDetailPage() {
  const params = useParams<{ topicId: string }>();
  const topicId = params.topicId as VocabTopicId;
  const meta = getTopicMeta(topicId);

  const topicWords = useMemo(() => (meta ? getVocabByTopic(meta.id) : []), [meta]);

  const [levelFilter, setLevelFilter] = useState<'all' | 'b1_b2' | CefrLevel>('all');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  // Quick 5-question topic quiz modal
  const [quizOpen, setQuizOpen] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [qScore, setQScore] = useState(0);
  const [qDone, setQDone] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  const { playTrack, playQueue } = useAudio();
  const { items: savedItems } = useSavedItems();

  const savedTexts = useMemo(
    () => new Set(savedItems.map((i) => i.textEn.trim().toLowerCase())),
    [savedItems]
  );

  const filteredWords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return topicWords.filter((v) => {
      if (levelFilter === 'b1_b2' && v.cefr !== 'B1' && v.cefr !== 'B2') return false;
      if (levelFilter !== 'all' && levelFilter !== 'b1_b2' && v.cefr !== levelFilter) return false;
      if (!q) return true;
      return (
        v.headword.toLowerCase().includes(q) ||
        v.arabicEgyptian.toLowerCase().includes(q) ||
        v.example.en.toLowerCase().includes(q)
      );
    });
  }, [topicWords, levelFilter, search]);

  const quizPool = useMemo(() => {
    const b1b2First = [
      ...topicWords.filter((w) => w.cefr === 'B1' || w.cefr === 'B2'),
      ...topicWords.filter((w) => w.cefr === 'A2' || w.cefr === 'A1'),
    ];
    return b1b2First.slice(0, 5);
  }, [topicWords]);

  const currentQuizWord = quizPool[qIdx];

  const quizOptions = useMemo(() => {
    if (!currentQuizWord) return [];
    const others = ALL_VOCABULARY.filter((v) => v.lemma !== currentQuizWord.lemma)
      .slice((qIdx * 7) % Math.max(1, ALL_VOCABULARY.length - 4), ((qIdx * 7) % Math.max(1, ALL_VOCABULARY.length - 4)) + 3);
    return [currentQuizWord, ...others].sort((a, b) => a.lemma.localeCompare(b.lemma));
  }, [currentQuizWord, qIdx]);

  if (!meta) {
    return (
      <div className="space-y-4">
        <BackBar href="/vocabulary" label="رجوع لأكاديمية الكلمات" />
        <EmptyState
          title="الموضوع غير موجود"
          description="اختار أي موضوع من الـ 20 موضوعًا المتاحين في أكاديمية الكلمات."
          backHref="/vocabulary"
          backLabel="عرض كل المواضيع"
        />
      </div>
    );
  }

  function startQuiz() {
    setQIdx(0);
    setQScore(0);
    setQDone(false);
    setLastFeedback(null);
    setQuizOpen(true);
  }

  async function answerQuiz(chosenLemma: string) {
    if (!currentQuizWord || !meta) return;
    const isCorrect = chosenLemma === currentQuizWord.lemma;
    const nextScore = isCorrect ? qScore + 1 : qScore;
    if (isCorrect) {
      setQScore(nextScore);
      setLastFeedback(`صح! "${currentQuizWord.headword}" تعني: ${currentQuizWord.arabicEgyptian}`);
    } else {
      setLastFeedback(`الصح كانت "${currentQuizWord.headword}" (${currentQuizWord.arabicEgyptian})`);
      await recordWeakness({
        category: 'vocabulary',
        refId: currentQuizWord.lemma,
        labelEn: currentQuizWord.headword,
        labelAr: currentQuizWord.arabicEgyptian,
      });
      emitStorageSync();
    }

    if (qIdx + 1 < quizPool.length) {
      setQIdx((i) => i + 1);
    } else {
      setQDone(true);
      await recordActivityAndXp({
        kind: 'vocab',
        minutes: 3,
        xp: Math.max(10, nextScore * 12),
        details: `topic_quiz:${meta.id}`,
      });
      emitStorageSync();
    }
  }

  async function saveWord(v: (typeof ALL_VOCABULARY)[number]) {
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
      sourceTitle: meta?.titleAr ?? 'موضوع حياتي',
      sourceUrl: `/vocabulary/${v.lemma}`,
      tags: [v.cefr, meta!.id, ...v.topics],
    });
    emitStorageSync();
    setNotice(`تم حفظ "${v.headword}" في مكتبتك وجاهزة للمراجعة الذكية!`);
  }

  function playTopicWordsQueue() {
    const queueList = filteredWords.slice(0, 15).map((v) => ({
      id: v.id,
      title: v.headword,
      subtitle: v.arabicEgyptian,
      textEn: `${v.headword}. ${v.example.en}`,
      sourceType: 'word' as const,
    }));
    if (queueList.length) {
      playQueue(queueList, 0);
    }
  }

  const levelCounts = CEFR_LEVELS.map((lvl) => ({
    lvl,
    count: topicWords.filter((w) => w.cefr === lvl).length,
  }));

  return (
    <div className="space-y-6">
      <BackBar href="/vocabulary" label="رجوع لكل المواضيع الـ 20" />

      <Card className="p-5 sm:p-6 space-y-4">
        <WordVisual
          visual={{
            kind: 'concept',
            palette: meta.palette,
            icon: meta.icon,
            sceneAr: meta.descAr,
          }}
          headword={meta.titleEn}
        />

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold">{meta.titleAr}</h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              يغطي مواقف: <EnText className="inline">{meta.playlistCoverageAr}</EnText>
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <Badge tone="primary">{topicWords.length} كلمة في الموضوع</Badge>
              {levelCounts.map(({ lvl, count }) => (
                <Badge key={lvl}>{lvl}: {count}</Badge>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="primary" size="sm" onClick={playTopicWordsQueue} disabled={!filteredWords.length}>
              <Headphones className="w-4 h-4" />
              <span>شغّل كلمات الموضوع في المشغل</span>
            </Button>
            <Button variant="emerald" size="sm" onClick={startQuiz} disabled={!quizPool.length}>
              <Sparkles className="w-4 h-4" />
              <span>اختبر نفسك في الموضوع</span>
            </Button>
          </div>
        </div>
      </Card>

      {/* Level filter pills + search */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: `الكل (${topicWords.length})` },
            { id: 'b1_b2', label: 'متوسط ومتقدم B1–B2' },
            ...CEFR_LEVELS.map((l) => ({ id: l, label: l })),
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setLevelFilter(btn.id as typeof levelFilter)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                levelFilter === btn.id
                  ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                  : 'bg-[var(--bg)] border-[var(--border)] hover:bg-[var(--surface-muted)]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="دور جوه الموضوع..."
            className="w-full pr-9 pl-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
          />
        </div>
      </Card>

      {notice && (
        <div className="p-3 rounded-xl bg-[var(--emerald-soft)] text-[var(--emerald)] text-xs sm:text-sm font-medium">
          {notice}
        </div>
      )}

      {filteredWords.length === 0 ? (
        <EmptyState
          title="مفيش كلمات في الفلتر ده"
          description="جرّب تختار الكل عشان تشوف كل كلمات الموضوع."
          action={<Button onClick={() => { setLevelFilter('all'); setSearch(''); }}>عرض كل المستويات</Button>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWords.map((v) => {
            const isSaved = savedTexts.has(v.headword.toLowerCase());
            return (
              <Card key={v.id} className="p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2.5">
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
                        aria-label={`نطق ${v.headword}`}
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
                        onClick={() => void saveWord(v)}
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
                  <p className="text-xs text-[var(--text-muted)]" dir="ltr">
                    {v.simpleEnglishDef}
                  </p>

                  <div className="p-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
                    <EnText className="text-xs font-medium block">{v.example.en}</EnText>
                    <p className="text-[11px] text-[var(--text-muted)]">{v.example.ar}</p>
                  </div>

                  <div className="flex flex-wrap gap-1" dir="ltr">
                    {v.collocations.slice(0, 2).map((c) => (
                      <span
                        key={c}
                        className="text-[10px] font-en px-2 py-0.5 rounded bg-[var(--surface-muted)] border border-[var(--border)]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={`/vocabulary/${v.lemma}`}
                  className="text-xs font-semibold text-[var(--primary)] hover:underline pt-1"
                >
                  افتح درس الكلمة ←
                </Link>
              </Card>
            );
          })}
        </div>
      )}

      {/* Quick 5-question Quiz Modal */}
      <Modal open={quizOpen} onClose={() => setQuizOpen(false)} title={`اختبار سريع — ${meta.titleAr}`}>
        {!qDone && currentQuizWord ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>سؤال {qIdx + 1} من {quizPool.length}</span>
              <span>النتيجة: {qScore}</span>
            </div>

            {lastFeedback && (
              <div className="p-2.5 rounded-xl bg-[var(--surface-muted)] text-xs font-medium">
                {lastFeedback}
              </div>
            )}

            <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1.5 text-center">
              <p className="text-xs text-[var(--text-muted)]">اختار الكلمة المناسبة للمعنى:</p>
              <p className="text-base font-bold">{currentQuizWord.arabicEgyptian}</p>
              <EnText className="text-xs text-[var(--text-muted)] block">
                &ldquo;{currentQuizWord.example.en.replace(new RegExp(currentQuizWord.headword, 'gi'), '_____')}&rdquo;
              </EnText>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              {quizOptions.map((opt) => (
                <button
                  key={opt.lemma}
                  type="button"
                  onClick={() => void answerQuiz(opt.lemma)}
                  className="p-3 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--primary)]/8 transition cursor-pointer text-center"
                >
                  <EnText className="text-base font-bold">{opt.headword}</EnText>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center space-y-4 py-4">
            <CheckCircle2 className="w-10 h-10 text-[var(--emerald)] mx-auto" />
            <p className="text-xl font-bold">
              أحرزت {qScore} من {quizPool.length} في {meta.titleAr}!
            </p>
            {lastFeedback && <p className="text-xs text-[var(--text-muted)]">{lastFeedback}</p>}
            <p className="text-sm text-[var(--text-muted)]">
              تم تسجيل نقاطك وتحديث نقاط الضعف اللي محتاجة مراجعة ذكية.
            </p>
            <div className="flex justify-center gap-2">
              <Button onClick={startQuiz}>جرّب جولة تانية</Button>
              <Button variant="outline" onClick={() => setQuizOpen(false)}>إغلاق</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
