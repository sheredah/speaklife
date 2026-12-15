'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  LifeBuoy,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  getRescuePhrases,
  getSituationBySlug,
  getVocabByLemma,
} from '@/content/registry';
import { SITUATION_CATEGORY_LABELS } from '@/content/schema/situation.schema';
import type { CefrLevel } from '@/content/schema/types';
import { useAudio } from '@/components/audio/AudioProvider';
import { VoicePracticeWidget } from '@/components/audio/VoicePracticeWidget';
import { BackBar } from '@/components/ui/BackBar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { EnText } from '@/components/ui/EnText';
import { Modal } from '@/components/ui/Modal';
import { emitStorageSync, useSavedItems, useUserProfile } from '@/storage/hooks';
import {
  getSituationProgress,
  recordActivityAndXp,
  recordWeakness,
  saveItemToLibrary,
  saveSituationProgress,
} from '@/storage/repositories';

type StageTab = 'kit' | 'dialogue' | 'practice' | 'challenge';
type RegisterView = 'natural' | 'formal' | 'casual';

export default function SituationDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === 'string' ? params.slug : '';
  const situation = getSituationBySlug(slug);

  const { profile } = useUserProfile();
  const { items: savedItems } = useSavedItems();
  const { playTrack, playQueue } = useAudio();

  const [activeLevel, setActiveLevel] = useState<CefrLevel>('A2');
  const [stage, setStage] = useState<StageTab>('kit');
  const [registerView, setRegisterView] = useState<RegisterView>('natural');
  const [showArabicDialogue, setShowArabicDialogue] = useState(true);
  const [rescueOpen, setRescueOpen] = useState(false);

  // Roleplay state
  const [rpIndex, setRpIndex] = useState(0);
  const [rpSelectedOptionId, setRpSelectedOptionId] = useState<string | null>(null);
  const [rpCompleted, setRpCompleted] = useState(false);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [completedLevels, setCompletedLevels] = useState<CefrLevel[]>([]);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!situation) return;
    let active = true;
    void getSituationProgress(situation.slug).then((prog) => {
      if (!active) return;
      if (prog) {
        setCompletedLevels(prog.completedLevels);
        if (situation.levels[prog.activeLevel]) {
          setActiveLevel(prog.activeLevel);
          return;
        }
      }
      if (situation.levels[profile.level]) {
        setActiveLevel(profile.level);
      } else {
        setActiveLevel(situation.availableLevels[0]);
      }
    });
    return () => {
      active = false;
    };
  }, [situation, profile.level]);

  const savedTexts = useMemo(
    () => new Set(savedItems.map((i) => i.textEn.trim().toLowerCase())),
    [savedItems]
  );

  const allRescue = useMemo(() => getRescuePhrases(), []);

  if (!situation) {
    return (
      <EmptyState
        title="الموقف غير موجود"
        description="الرابط ده مش متطابق مع أي موقف في المكتبة حاليًا."
        backHref="/situations"
        backLabel="رجوع لمكتبة المواقف"
      />
    );
  }

  const block = situation.levels[activeLevel] ?? situation.levels[situation.availableLevels[0]];
  if (!block) return null;

  function switchLevel(lvl: CefrLevel) {
    if (!situation?.levels[lvl]) return;
    setActiveLevel(lvl);
    setRpIndex(0);
    setRpSelectedOptionId(null);
    setRpCompleted(false);
    setQuizAnswers({});
    setStatusNotice(null);
    void saveSituationProgress(situation.slug, { activeLevel: lvl }).then(() => emitStorageSync());
  }

  async function saveVocabInSituation(lemma: string) {
    const entry = getVocabByLemma(lemma);
    if (!entry || !situation) return;
    await saveItemToLibrary({
      type: 'word',
      refId: entry.id,
      textEn: entry.headword,
      textAr: entry.arabicEgyptian,
      cefr: entry.cefr,
      ipa: entry.ipa,
      contextSentenceEn: entry.example.en,
      contextSentenceAr: entry.example.ar,
      sourceType: 'situation',
      sourceTitle: `${situation.titleAr} (${activeLevel})`,
      sourceUrl: `/situations/${situation.slug}`,
      tags: ['situation', activeLevel, ...situation.tracks],
    });
    emitStorageSync();
    setStatusNotice(`تم حفظ "${entry.headword}" بسياقها في مكتبتك!`);
  }

  async function saveExpressionInSituation(
    expr: NonNullable<typeof block>['essentialExpressions'][number]
  ) {
    if (!situation) return;
    const text = expr[registerView];
    await saveItemToLibrary({
      type: 'expression',
      textEn: text,
      textAr: expr.ar,
      cefr: activeLevel,
      contextSentenceEn: text,
      contextSentenceAr: expr.ar,
      sourceType: 'situation',
      sourceTitle: `${situation.titleAr} (${activeLevel})`,
      sourceUrl: `/situations/${situation.slug}`,
      tags: [registerView, activeLevel],
    });
    emitStorageSync();
    setStatusNotice(`تم حفظ التعبير في مكتبتك!`);
  }

  function handlePlayDialogueQueue() {
    if (!block || !situation) return;
    playQueue(
      block.dialogue.map((line, i) => ({
        id: `${situation.slug}_${activeLevel}_${line.id}`,
        title: `${line.speaker}: ${line.en}`,
        subtitle: `${situation.titleAr} (${i + 1}/${block.dialogue.length})`,
        textEn: line.en,
        sourceType: 'dialogue',
      })),
      0
    );
  }

  const currentRpNode = block.branchingRoleplay[rpIndex];
  const selectedRpOption = currentRpNode?.options.find((o) => o.id === rpSelectedOptionId) ?? null;

  async function selectRoleplayOption(optId: string) {
    if (!currentRpNode || !situation) return;
    setRpSelectedOptionId(optId);
    const opt = currentRpNode.options.find((o) => o.id === optId);
    if (opt?.quality === 'needs_work') {
      await recordWeakness({
        category: 'situation',
        refId: situation.slug,
        labelEn: situation.titleEn,
        labelAr: situation.titleAr,
      });
      emitStorageSync();
    }
  }

  function advanceRoleplay() {
    if (!selectedRpOption) return;
    if (selectedRpOption.nextNodeId) {
      const nextIdx = block!.branchingRoleplay.findIndex(
        (n) => n.id === selectedRpOption.nextNodeId
      );
      if (nextIdx >= 0) {
        setRpIndex(nextIdx);
        setRpSelectedOptionId(null);
        return;
      }
    }
    if (rpIndex + 1 < block!.branchingRoleplay.length) {
      setRpIndex((i) => i + 1);
      setRpSelectedOptionId(null);
    } else {
      setRpCompleted(true);
      void saveSituationProgress(situation!.slug, {
        activeLevel,
        roleplayCompleted: true,
        completedStages: ['practice'],
      }).then(() => emitStorageSync());
    }
  }

  async function selectQuizAnswer(qId: string, optIdx: number, correctIndex: number, questionAr: string) {
    setQuizAnswers((prev) => ({ ...prev, [qId]: optIdx }));
    if (optIdx !== correctIndex && situation) {
      await recordWeakness({
        category: 'situation',
        refId: situation.slug,
        labelEn: `${situation.titleEn} (${activeLevel})`,
        labelAr: questionAr.slice(0, 45),
      });
      emitStorageSync();
    }
  }

  async function markLevelComplete() {
    if (!situation || !block) return;
    const quizCorrect = block.comprehensionQuiz.filter(
      (q) => quizAnswers[q.id] === q.correctIndex
    ).length;
    const scorePct = Math.round((quizCorrect / Math.max(1, block.comprehensionQuiz.length)) * 100);

    const updated = await saveSituationProgress(situation.slug, {
      activeLevel,
      completedStages: ['kit', 'dialogue', 'practice', 'challenge'],
      completedLevels: [activeLevel],
      roleplayCompleted: rpCompleted || undefined,
      quizBestScore: scorePct,
    });
    await recordActivityAndXp({
      kind: 'situation',
      minutes: 6,
      xp: 35,
      details: `${situation.slug}:${activeLevel}`,
    });
    setCompletedLevels(updated.completedLevels);
    emitStorageSync();
    setStatusNotice(`عاش! خلصت مستوى ${activeLevel} للموقف ده واتضافلك 35 XP.`);
  }

  return (
    <div className="space-y-6">
      <BackBar
        href="/situations"
        label="كل المواقف"
        rightSlot={
          <Button variant="outline" size="sm" onClick={() => setRescueOpen(true)}>
            <LifeBuoy className="w-4 h-4 text-[var(--amber)]" />
            <span>جمل الإنقاذ (لو وقفت)</span>
          </Button>
        }
      />

      {/* Header + CEFR Switcher */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge>{SITUATION_CATEGORY_LABELS[situation.category]}</Badge>
              {completedLevels.includes(activeLevel) && (
                <Badge tone="emerald">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>أنهيت {activeLevel}</span>
                </Badge>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold">{situation.titleAr}</h1>
            <EnText className="text-sm font-semibold text-[var(--primary)] block">
              {situation.titleEn}
            </EnText>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed pt-1">
              {situation.overviewAr}
            </p>
          </div>
        </div>

        {/* CEFR Level Switcher */}
        <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-[var(--text-muted)]">مستوى الموقف:</span>
            {situation.availableLevels.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => switchLevel(lvl)}
                aria-pressed={activeLevel === lvl}
                className={`px-3 py-1.5 rounded-xl text-xs font-en font-bold border transition cursor-pointer ${
                  activeLevel === lvl
                    ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                    : 'bg-[var(--bg)] border-[var(--border)] hover:border-[var(--primary)]'
                }`}
              >
                {lvl}
                {completedLevels.includes(lvl) ? ' ✓' : ''}
              </button>
            ))}
          </div>
          <p className="text-xs text-[var(--text-muted)]">{block.levelSummaryAr}</p>
        </div>
      </Card>

      {statusNotice && (
        <div className="p-3 rounded-xl bg-[var(--emerald-soft)] text-[var(--emerald)] text-sm font-medium">
          {statusNotice}
        </div>
      )}

      {/* 4-Stage Navigation Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(
          [
            { id: 'kit', label: '1. العُدة والكلمات' },
            { id: 'dialogue', label: '2. الحوار والأخطاء' },
            { id: 'practice', label: '3. المحاكي والاختبار' },
            { id: 'challenge', label: '4. النطق والتحدي' },
          ] as { id: StageTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStage(tab.id)}
            aria-pressed={stage === tab.id}
            className={`px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
              stage === tab.id
                ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm'
                : 'bg-[var(--surface)] border-[var(--border)] hover:bg-[var(--surface-muted)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Stage 1: Survival Kit */}
      {stage === 'kit' && (
        <div className="space-y-5">
          <Card className="p-5 space-y-3">
            <h2 className="font-bold text-base">أهدافك في الموقف ده</h2>
            <ul className="space-y-1.5 text-sm text-[var(--text-muted)]">
              {situation.objectivesAr.map((obj) => (
                <li key={obj}>• {obj}</li>
              ))}
            </ul>
          </Card>

          <Card className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-base">الجمل الأساسية — مبدّل الرسمية</h2>
              <div className="inline-flex rounded-xl border border-[var(--border)] p-0.5 bg-[var(--surface-muted)]/60">
                {(
                  [
                    { id: 'formal', label: 'رسمي (Formal)' },
                    { id: 'natural', label: 'طبيعي (Natural)' },
                    { id: 'casual', label: 'ودي (Casual)' },
                  ] as { id: RegisterView; label: string }[]
                ).map((reg) => (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => setRegisterView(reg.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs cursor-pointer transition ${
                      registerView === reg.id
                        ? 'bg-[var(--surface)] text-[var(--primary)] font-semibold shadow-sm'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {reg.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {block.essentialExpressions.map((expr, idx) => {
                const currentText = expr[registerView];
                const isSaved = savedTexts.has(currentText.trim().toLowerCase());
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <EnText className="text-sm sm:text-base font-bold block">{currentText}</EnText>
                      <p className="text-xs text-[var(--text-muted)]">{expr.ar}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label="تشغيل الجملة"
                        onClick={() =>
                          playTrack({
                            id: `expr_${idx}`,
                            title: currentText,
                            subtitle: expr.ar,
                            textEn: currentText,
                            sourceType: 'sentence',
                          })
                        }
                        className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                      </button>
                      <Button
                        size="sm"
                        variant={isSaved ? 'emerald' : 'outline'}
                        onClick={() => void saveExpressionInSituation(expr)}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="font-bold text-base">الكلمات المهمة في المستوى ده ({activeLevel})</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {block.vocabLemmas.map((lemma) => {
                const entry = getVocabByLemma(lemma);
                if (!entry) return null;
                const isSaved = savedTexts.has(entry.headword.toLowerCase());
                return (
                  <div
                    key={lemma}
                    className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg)]/50 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        href={`/vocabulary/${entry.lemma}`}
                        className="font-en font-bold text-sm hover:text-[var(--primary)]"
                      >
                        {entry.headword}
                      </Link>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`نطق ${entry.headword}`}
                          onClick={() =>
                            playTrack({
                              id: entry.id,
                              title: entry.headword,
                              subtitle: entry.arabicEgyptian,
                              textEn: entry.headword,
                              sourceType: 'word',
                            })
                          }
                          className="p-1 rounded-lg hover:bg-[var(--surface-muted)] cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                        </button>
                        <button
                          type="button"
                          aria-label={`حفظ ${entry.headword}`}
                          onClick={() => void saveVocabInSituation(lemma)}
                          className={`p-1 rounded-lg cursor-pointer ${
                            isSaved ? 'text-[var(--emerald)]' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-[var(--text-muted)]">{entry.arabicEgyptian}</p>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* Stage 2: Dialogue + Mistakes + Grammar */}
      {stage === 'dialogue' && (
        <div className="space-y-5">
          <Card className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-base flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[var(--primary)]" />
                <span>الحوار الحقيقي ({activeLevel})</span>
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" variant="primary" onClick={handlePlayDialogueQueue}>
                  <Headphones className="w-4 h-4" />
                  <span>شغّل الحوار في المشغل</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowArabicDialogue((v) => !v)}
                >
                  {showArabicDialogue ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span>{showArabicDialogue ? 'إخفاء الترجمة' : 'إظهار الترجمة'}</span>
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              {block.dialogue.map((line) => (
                <div
                  key={line.id}
                  className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-[var(--primary)]">
                      {line.speaker} ({line.roleAr})
                    </span>
                    <EnText className="text-sm sm:text-base font-medium block">{line.en}</EnText>
                    {showArabicDialogue && (
                      <p className="text-xs text-[var(--text-muted)]">{line.ar}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label="تشغيل السطر"
                    onClick={() =>
                      playTrack({
                        id: line.id,
                        title: line.en,
                        subtitle: `${line.speaker}: ${line.ar}`,
                        textEn: line.en,
                        sourceType: 'dialogue',
                      })
                    }
                    className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
                  >
                    <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                  </button>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid md:grid-cols-2 gap-4">
            <Card className="p-5 space-y-3">
              <h3 className="font-bold text-sm flex items-center gap-2 text-[var(--amber)]">
                <AlertTriangle className="w-4 h-4" />
                <span>أخطاء المصريين الشائعة في الموقف ده</span>
              </h3>
              {block.egyptianMistakes.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[var(--amber-soft)]/60 border border-[var(--amber)]/25 space-y-1.5 text-xs"
                >
                  <p>
                    <span className="font-semibold text-[var(--rose)]">غلط: </span>
                    <EnText className="line-through">{m.wrong}</EnText>
                  </p>
                  <p>
                    <span className="font-semibold text-[var(--emerald)]">الصح: </span>
                    <EnText className="font-semibold">{m.right}</EnText>
                  </p>
                  <p className="text-[var(--text-muted)]">{m.whyAr}</p>
                </div>
              ))}
            </Card>

            <Card className="p-5 space-y-3">
              <h3 className="font-bold text-sm flex items-center gap-2 text-[var(--primary)]">
                <Sparkles className="w-4 h-4" />
                <span>قاعدة الموقف: {block.grammarTip.titleAr}</span>
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {block.grammarTip.explanationAr}
              </p>
              <div className="p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-1">
                <EnText className="text-sm font-semibold block">{block.grammarTip.exampleEn}</EnText>
                <p className="text-xs text-[var(--text-muted)]">{block.grammarTip.exampleAr}</p>
              </div>
              <div className="pt-2 space-y-2">
                <p className="text-xs font-semibold">ردود متوقعة من الطرف الآخر:</p>
                {block.expectedResponses.map((er, i) => (
                  <div key={i} className="text-xs p-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)]">
                    <EnText className="font-semibold block">{er.en}</EnText>
                    <span className="text-[var(--text-muted)]">{er.ar} ({er.whenAr})</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Stage 3: Branching Roleplay & Quiz */}
      {stage === 'practice' && (
        <div className="space-y-5">
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-base">المحاكي الحواري المتشعب (Roleplay)</h2>
              <Badge tone="primary">
                جولة {Math.min(rpIndex + 1, block.branchingRoleplay.length)} /{' '}
                {block.branchingRoleplay.length}
              </Badge>
            </div>

            {rpCompleted ? (
              <div className="p-5 rounded-2xl bg-[var(--emerald-soft)] border border-[var(--emerald)]/30 text-center space-y-3">
                <p className="font-bold text-base text-[var(--emerald)]">
                  عاش! خلصت المحادثة التفاعلية في الموقف ده!
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setRpIndex(0);
                    setRpSelectedOptionId(null);
                    setRpCompleted(false);
                  }}
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>جرّب المحاكاة من الأول</span>
                </Button>
              </div>
            ) : (
              currentRpNode && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-1.5">
                    <span className="text-xs font-bold text-[var(--primary)]">
                      {currentRpNode.partnerName} بيقولك:
                    </span>
                    <EnText className="text-base font-bold block">
                      {currentRpNode.partnerLineEn}
                    </EnText>
                    <p className="text-xs text-[var(--text-muted)]">{currentRpNode.partnerLineAr}</p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[var(--text-muted)]">اختار ردك:</p>
                    {currentRpNode.options.map((opt) => {
                      const picked = rpSelectedOptionId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => void selectRoleplayOption(opt.id)}
                          className={`w-full text-right p-3.5 rounded-xl border transition cursor-pointer space-y-1 ${
                            picked
                              ? opt.quality === 'needs_work'
                                ? 'border-[var(--rose)] bg-[var(--rose-soft)]'
                                : 'border-[var(--emerald)] bg-[var(--emerald-soft)]'
                              : 'border-[var(--border)] bg-[var(--bg)]/60 hover:border-[var(--primary)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <EnText className="text-sm font-semibold">{opt.textEn}</EnText>
                            <Badge>{opt.register}</Badge>
                          </div>
                          <p className="text-xs text-[var(--text-muted)]">{opt.textAr}</p>
                        </button>
                      );
                    })}
                  </div>

                  {selectedRpOption && (
                    <div className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs sm:text-sm font-medium">{selectedRpOption.feedbackAr}</p>
                      <Button size="sm" onClick={advanceRoleplay}>
                        {selectedRpOption.nextNodeId || rpIndex + 1 < block.branchingRoleplay.length
                          ? 'الرد التالي'
                          : 'إنهاء المحاكاة'}
                      </Button>
                    </div>
                  )}
                </div>
              )
            )}
          </Card>

          {/* Comprehension Quiz */}
          <Card className="p-5 space-y-4">
            <h2 className="font-bold text-base">اختبار الفهم السريع</h2>
            <div className="space-y-4">
              {block.comprehensionQuiz.map((q, qIdx) => {
                const chosen = quizAnswers[q.id];
                const isAnswered = typeof chosen === 'number';
                return (
                  <div key={q.id} className="p-4 rounded-xl border border-[var(--border)] space-y-2.5">
                    <p className="text-sm font-bold">
                      {qIdx + 1}. {q.questionAr}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt, idx) => {
                        const isChosen = chosen === idx;
                        const isCorrect = idx === q.correctIndex;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => void selectQuizAnswer(q.id, idx, q.correctIndex, q.questionAr)}
                            className={`w-full text-right px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm cursor-pointer transition ${
                              !isAnswered
                                ? 'border-[var(--border)] hover:border-[var(--primary)]'
                                : isCorrect
                                ? 'border-[var(--emerald)] bg-[var(--emerald-soft)] font-semibold'
                                : isChosen
                                ? 'border-[var(--rose)] bg-[var(--rose-soft)]'
                                : 'border-[var(--border)] opacity-70'
                            }`}
                          >
                            <EnText>{opt}</EnText>
                          </button>
                        );
                      })}
                    </div>
                    {isAnswered && (
                      <p className="text-xs text-[var(--text-muted)] pt-1">{q.explanationAr}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* Stage 4: Voice Practice + Real-Life Challenge */}
      {stage === 'challenge' && (
        <div className="space-y-5">
          <VoicePracticeWidget
            targetText={block.essentialExpressions[0]?.natural ?? situation.titleEn}
            label="تدرّب على أهم جملة في الموقف بصوتك"
          />

          <Card className="p-5 space-y-4">
            <h2 className="font-bold text-base">تحدي الحياة الحقيقية (Real-Life Challenge)</h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {block.realLifeChallengeAr}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <Button variant="emerald" size="lg" onClick={() => void markLevelComplete()}>
                <CheckCircle2 className="w-5 h-5" />
                <span>
                  {completedLevels.includes(activeLevel)
                    ? `أتممت مستوى ${activeLevel} (تحديث النتيجة)`
                    : `اعتمد إتمام مستوى ${activeLevel} (+35 XP)`}
                </span>
              </Button>
              <Link href="/library" className="text-xs text-[var(--primary)] hover:underline">
                اذهب لمكتبتي الشخصية لمراجعة ما حفظته
              </Link>
            </div>
          </Card>
        </div>
      )}

      {/* Rescue Phrases Drawer Modal */}
      <Modal open={rescueOpen} onClose={() => setRescueOpen(false)} title="جمل الإنقاذ — لو وقفت أو نسيت كلمة">
        <div className="space-y-3">
          <p className="text-xs text-[var(--text-muted)]">
            الجمل دي بتخليك تكمل المحادثة بثقة بدل ما تتجمد لو مسمعتش أو نسيت كلمة:
          </p>
          {allRescue.slice(0, 8).map((rp) => (
            <div
              key={rp.id}
              className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg)]/60 flex items-start justify-between gap-3"
            >
              <div className="space-y-1">
                <EnText className="text-sm font-bold block">{rp.natural}</EnText>
                <p className="text-xs text-[var(--text-muted)]">{rp.arabicMeaning}</p>
              </div>
              <button
                type="button"
                aria-label="تشغيل جملة الإنقاذ"
                onClick={() =>
                  playTrack({
                    id: rp.id,
                    title: rp.natural,
                    subtitle: rp.arabicMeaning,
                    textEn: rp.natural,
                    sourceType: 'sentence',
                  })
                }
                className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
              >
                <Volume2 className="w-4 h-4 text-[var(--primary)]" />
              </button>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
