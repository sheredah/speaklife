'use client';

import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  HelpCircle,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SIMULATOR_SCENARIOS, type SimulatorScenario } from '@/content/packs/simulator/scenarios';
import { getRescuePhrases } from '@/content/registry';
import { LEARNING_GOALS_META } from '@/content/schema/types';
import { evaluateFreeResponse, type FreeResponseEvaluation } from '@/engines/simulator-engine';
import { emitStorageSync } from '@/storage/hooks';
import { recordActivityAndXp, recordWeakness, saveItemToLibrary } from '@/storage/repositories';
import { useAudio } from '@/components/audio/AudioProvider';
import { VoicePracticeWidget } from '@/components/audio/VoicePracticeWidget';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EnText } from '@/components/ui/EnText';

interface ChatMessage {
  id: string;
  sender: 'partner' | 'user';
  speaker: string;
  textEn: string;
  textAr?: string;
  evaluation?: {
    feedbackAr: string;
    upgradeEn: string;
    tier: 'weak' | 'natural' | 'pro';
    traps: FreeResponseEvaluation['traps'];
  };
}

export default function ConversationSimulatorPage() {
  const { playTrack } = useAudio();
  const rescuePhrases = useMemo(() => getRescuePhrases().slice(0, 6), []);

  const [activeScenario, setActiveScenario] = useState<SimulatorScenario>(SIMULATOR_SCENARIOS[0]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [mode, setMode] = useState<'free' | 'guided'>('free');
  const [freeInput, setFreeInput] = useState('');
  const [showRescue, setShowRescue] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [completedScenarioIds, setCompletedScenarioIds] = useState<string[]>([]);

  const firstTurn = activeScenario.turns[0];
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: `init_${firstTurn.id}`,
      sender: 'partner',
      speaker: firstTurn.partnerSpeaker,
      textEn: firstTurn.partnerEn,
      textAr: firstTurn.partnerAr,
    },
  ]);

  const isFinished = turnIndex >= activeScenario.turns.length;
  const currentTurn = activeScenario.turns[turnIndex];

  function selectScenario(sc: SimulatorScenario) {
    setActiveScenario(sc);
    setTurnIndex(0);
    setFreeInput('');
    setSaveNotice(null);
    const t0 = sc.turns[0];
    setMessages([
      {
        id: `init_${sc.id}_${t0.id}`,
        sender: 'partner',
        speaker: t0.partnerSpeaker,
        textEn: t0.partnerEn,
        textAr: t0.partnerAr,
      },
    ]);
  }

  async function advanceConversation(
    userText: string,
    evalData: ChatMessage['evaluation']
  ) {
    const nextIdx = turnIndex + 1;
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      speaker: 'أنت',
      textEn: userText,
      evaluation: evalData,
    };

    const nextMessages: ChatMessage[] = [...messages, userMsg];

    if (evalData && evalData.traps.length > 0) {
      for (const tr of evalData.traps) {
        await recordWeakness({
          category: 'phrase',
          refId: tr.id,
          labelEn: tr.correctionEn,
          labelAr: tr.explanationAr.slice(0, 50),
        });
      }
      emitStorageSync();
    }

    if (nextIdx < activeScenario.turns.length) {
      const nextTurn = activeScenario.turns[nextIdx];
      nextMessages.push({
        id: `p_${nextTurn.id}_${Date.now()}`,
        sender: 'partner',
        speaker: nextTurn.partnerSpeaker,
        textEn: nextTurn.partnerEn,
        textAr: nextTurn.partnerAr,
      });
      setMessages(nextMessages);
      setTurnIndex(nextIdx);
    } else {
      setMessages(nextMessages);
      setTurnIndex(nextIdx);
      if (!completedScenarioIds.includes(activeScenario.id)) {
        setCompletedScenarioIds((prev) => [...prev, activeScenario.id]);
      }
      await recordActivityAndXp({
        kind: 'simulator',
        minutes: 5,
        xp: 40,
        details: activeScenario.id,
      });
      emitStorageSync();
    }
    setFreeInput('');
  }

  async function handleSubmitFree() {
    if (!currentTurn || !freeInput.trim()) return;
    const res = evaluateFreeResponse(freeInput, currentTurn);
    await advanceConversation(freeInput.trim(), {
      feedbackAr: res.feedbackAr,
      upgradeEn: res.upgradeEn,
      tier: res.tier,
      traps: res.traps,
    });
  }

  async function handleChooseGuided(choice: (typeof activeScenario.turns)[number]['choices'][number]) {
    if (!currentTurn) return;
    await advanceConversation(choice.textEn, {
      feedbackAr: choice.feedbackAr,
      upgradeEn: choice.tier === 'pro' ? choice.textEn : currentTurn.proUpgradeEn,
      tier: choice.tier,
      traps: [],
    });
  }

  async function saveUpgradeSentence(upgradeEn: string) {
    await saveItemToLibrary({
      type: 'sentence',
      textEn: upgradeEn,
      textAr: activeScenario.titleAr,
      cefr: activeScenario.level,
      contextSentenceEn: upgradeEn,
      contextSentenceAr: activeScenario.contextAr,
      sourceType: 'situation',
      sourceTitle: `محاكي: ${activeScenario.titleAr}`,
      sourceUrl: '/simulator',
      tags: ['simulator', activeScenario.track, activeScenario.level],
    });
    emitStorageSync();
    setSaveNotice('تم حفظ الصياغة المحترفة في مكتبتك والمراجعة الذكية!');
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-[var(--primary)]" />
            <span>محاكي المحادثة التفاعلي (Offline AI Coach)</span>
          </h1>
          <Badge tone="primary">{SIMULATOR_SCENARIOS.length} سيناريوهات واقعية جاهزة</Badge>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          اتكلم بحرية أو بالاختيارات في إنترفيوهات ومواقف حقيقية — المحاكي بيكتشف أخطاء الترجمة المصرية الحرفية فورًا ويديك بديل طبيعي B1/B2.
        </p>
      </div>

      {/* Scenario Switcher */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {SIMULATOR_SCENARIOS.map((sc) => {
          const active = sc.id === activeScenario.id;
          const done = completedScenarioIds.includes(sc.id);
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => selectScenario(sc)}
              className={`p-3 rounded-xl border text-right text-[var(--text)] transition cursor-pointer flex flex-col justify-between gap-2 ${
                active
                  ? 'border-[var(--primary)] bg-[var(--primary)]/15'
                  : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--primary)]/60'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <Badge tone="primary">{sc.level}</Badge>
                  {done && <CheckCircle2 className="w-4 h-4 text-[var(--emerald)]" />}
                </div>
                <p className="text-xs font-bold leading-snug">{sc.titleAr}</p>
              </div>
              <span className="text-[10px] text-[var(--text-muted)]">
                {LEARNING_GOALS_META[sc.track].labelAr}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Simulator Workspace */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Conversation Feed */}
        <Card className="lg:col-span-8 p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
            <div>
              <h2 className="font-bold text-base sm:text-lg">{activeScenario.titleAr}</h2>
              <p className="text-xs text-[var(--text-muted)]">{activeScenario.contextAr}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge>{activeScenario.partnerRole}</Badge>
              <Button variant="ghost" size="sm" onClick={() => selectScenario(activeScenario)}>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة من الأول</span>
              </Button>
            </div>
          </div>

          {saveNotice && (
            <div className="p-3 rounded-xl bg-[var(--emerald-soft)] text-[var(--emerald)] text-xs font-medium">
              {saveNotice}
            </div>
          )}

          {/* Chat Bubbles */}
          <div className="space-y-4 max-h-[54vh] overflow-y-auto px-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`space-y-2 ${msg.sender === 'user' ? 'mr-auto max-w-[92%]' : 'ml-auto max-w-[92%]'}`}
              >
                <div
                  className={`p-4 rounded-2xl border space-y-2 ${
                    msg.sender === 'partner'
                      ? 'bg-[var(--surface-muted)] border-[var(--border)]'
                      : 'bg-[var(--primary)]/10 border-[var(--primary)]/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[var(--text-muted)]">
                      {msg.speaker}
                    </span>
                    <button
                      type="button"
                      aria-label="استمع للجملة"
                      onClick={() =>
                        playTrack({
                          id: msg.id,
                          title: msg.textEn,
                          subtitle: msg.speaker,
                          textEn: msg.textEn,
                          sourceType: 'dialogue',
                        })
                      }
                      className="p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                    </button>
                  </div>
                  <EnText className="text-sm sm:text-base font-medium block leading-relaxed">
                    {msg.textEn}
                  </EnText>
                  {msg.textAr && (
                    <p className="text-xs text-[var(--text-muted)]">{msg.textAr}</p>
                  )}
                </div>

                {/* Live Coaching Evaluation after user turn */}
                {msg.evaluation && (
                  <div className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <Badge
                        tone={
                          msg.evaluation.tier === 'pro'
                            ? 'emerald'
                            : msg.evaluation.tier === 'natural'
                            ? 'primary'
                            : 'amber'
                        }
                      >
                        {msg.evaluation.tier === 'pro'
                          ? 'رد احترافي (B1–B2)'
                          : msg.evaluation.tier === 'natural'
                          ? 'رد طبيعي سليم'
                          : 'يحتاج تحسين بسيط'}
                      </Badge>
                      <span className="font-semibold">{msg.evaluation.feedbackAr}</span>
                    </div>

                    {msg.evaluation.traps.length > 0 && (
                      <div className="p-2.5 rounded-lg bg-[var(--rose-soft)] text-[var(--rose)] space-y-1">
                        {msg.evaluation.traps.map((t) => (
                          <div key={t.id} className="flex items-start gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>
                              تنبيه (<EnText className="font-bold">{t.matchedText}</EnText>): {t.explanationAr} ← الصح:{' '}
                              <EnText className="font-bold">{t.correctionEn}</EnText>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="p-2.5 rounded-lg bg-[var(--surface-muted)] flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-bold text-[var(--primary)] block">
                          صياغة مقترحة أقوى:
                        </span>
                        <EnText className="text-xs sm:text-sm font-medium block">
                          {msg.evaluation.upgradeEn}
                        </EnText>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void saveUpgradeSentence(msg.evaluation!.upgradeEn)}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>احفظ للمراجعة</span>
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* User Input / Guided Choices */}
          {isFinished ? (
            <div className="p-5 rounded-2xl bg-[var(--emerald-soft)] text-center space-y-3">
              <CheckCircle2 className="w-9 h-9 text-[var(--emerald)] mx-auto" />
              <h3 className="text-lg font-bold text-[var(--text)]">
                عاش! خلصت محاكاة "{activeScenario.titleAr}" (+40 XP)
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                أي جملة احترافية حفظتها بقت موجودة في مراجعة SM-2 الذكية، وتقدر تجرّب سيناريو جديد من فوق.
              </p>
              <Button onClick={() => selectScenario(activeScenario)}>أعد المحادثة للتثبيت</Button>
            </div>
          ) : currentTurn ? (
            <div className="pt-3 border-t border-[var(--border)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-[var(--primary)]">
                    مهمتك الآن: {currentTurn.userGoalAr}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">{currentTurn.hintAr}</p>
                </div>

                <div className="flex items-center gap-1.5 bg-[var(--surface-muted)] p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setMode('free')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      mode === 'free' ? 'bg-[var(--surface)] text-[var(--primary)] shadow-sm' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    كتابة حرة
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('guided')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      mode === 'guided' ? 'bg-[var(--surface)] text-[var(--primary)] shadow-sm' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    اختيارات موجهة
                  </button>
                </div>
              </div>

              {mode === 'free' ? (
                <div className="space-y-2">
                  <textarea
                    dir="ltr"
                    rows={3}
                    value={freeInput}
                    onChange={(e) => setFreeInput(e.target.value)}
                    placeholder="Type your natural English reply here..."
                    className="w-full p-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] font-en text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowRescue((s) => !s)}
                      className="text-xs font-semibold text-[var(--primary)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>{showRescue ? 'إخفاء جمل الإنقاذ' : 'نسيت كلمة؟ خد جملة إنقاذ'}</span>
                    </button>
                    <Button onClick={() => void handleSubmitFree()} disabled={!freeInput.trim()}>
                      <Send className="w-4 h-4" />
                      <span>إرسال وتقييم الرد</span>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {currentTurn.choices.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => void handleChooseGuided(ch)}
                      className="w-full text-left p-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)] hover:bg-[var(--primary)]/5 transition cursor-pointer"
                      dir="ltr"
                    >
                      <EnText className="text-sm font-medium">{ch.textEn}</EnText>
                    </button>
                  ))}
                </div>
              )}

              {showRescue && (
                <div className="p-3 rounded-xl bg-[var(--surface-muted)] space-y-2">
                  <p className="text-xs font-bold">اضغط على أي جملة إنقاذ لإضافتها لردك:</p>
                  <div className="flex flex-wrap gap-1.5" dir="ltr">
                    {rescuePhrases.map((rp) => (
                      <button
                        key={rp.id}
                        type="button"
                        onClick={() =>
                          setFreeInput((prev) => (prev ? `${prev.trim()} ${rp.natural}` : rp.natural))
                        }
                        className="text-xs font-en px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer"
                      >
                        {rp.natural}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </Card>

        {/* Voice Speaking Coach Side Column */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="p-4 space-y-2">
            <p className="text-xs font-bold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[var(--primary)]" />
              <span>اتمرن على الرد بصوتك</span>
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              بعد ما تقرأ الصياغة المقترحة، سجّل صوتك وقارنه بالنطق الأصلي.
            </p>
          </Card>

          <VoicePracticeWidget
            targetText={currentTurn ? currentTurn.naturalUpgradeEn : activeScenario.turns[0].naturalUpgradeEn}
            label="جرّب قول الرد الاحترافي ده بصوتك"
          />
        </div>
      </div>
    </div>
  );
}
