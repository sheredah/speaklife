'use client';

import {
  Bookmark,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Layers,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SHADOWING_DRILLS, type ShadowingDrill } from '@/content/packs/shadowing/drills';
import { CEFR_LEVELS, LEARNING_GOALS_META, type CefrLevel } from '@/content/schema/types';
import { useAudio } from '@/components/audio/AudioProvider';
import { VoicePracticeWidget } from '@/components/audio/VoicePracticeWidget';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EnText } from '@/components/ui/EnText';
import { emitStorageSync } from '@/storage/hooks';
import { recordActivityAndXp, saveItemToLibrary } from '@/storage/repositories';

export default function ShadowingStudioPage() {
  const { playTrack, playQueue, rate, cycleRate, accent, setAccent } = useAudio();

  const [levelFilter, setLevelFilter] = useState<'all' | CefrLevel>('all');
  const [selectedId, setSelectedId] = useState<string>(SHADOWING_DRILLS[0].id);
  const [blindListening, setBlindListening] = useState(false);
  const [practicedIds, setPracticedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const filteredDrills = useMemo(() => {
    if (levelFilter === 'all') return SHADOWING_DRILLS;
    return SHADOWING_DRILLS.filter((d) => d.level === levelFilter);
  }, [levelFilter]);

  const activeDrill: ShadowingDrill =
    SHADOWING_DRILLS.find((d) => d.id === selectedId) ?? filteredDrills[0] ?? SHADOWING_DRILLS[0];

  function playFullDrill() {
    playTrack({
      id: activeDrill.id,
      title: activeDrill.fullTextEn,
      subtitle: activeDrill.titleAr,
      textEn: activeDrill.fullTextEn,
      sourceType: 'dialogue',
    });
  }

  function playChunksQueue() {
    playQueue(
      activeDrill.chunks.map((c, idx) => ({
        id: `${activeDrill.id}_c_${idx}`,
        title: c.en,
        subtitle: `جزء ${idx + 1}: ${c.arHint}`,
        textEn: c.en,
        sourceType: 'sentence',
      })),
      0
    );
  }

  async function markDrillDone() {
    if (!practicedIds.includes(activeDrill.id)) {
      setPracticedIds((prev) => [...prev, activeDrill.id]);
    }
    await recordActivityAndXp({
      kind: 'shadowing',
      minutes: 4,
      xp: 25,
      details: activeDrill.id,
    });
    emitStorageSync();
    setNotice(`عاش! اتضافلك +25 XP على تمرين الترديد والاستماع.`);
  }

  async function saveToLibrary() {
    await saveItemToLibrary({
      type: 'sentence',
      refId: activeDrill.id,
      textEn: activeDrill.fullTextEn,
      textAr: activeDrill.fullTextAr,
      cefr: activeDrill.level,
      contextSentenceEn: activeDrill.fullTextEn,
      contextSentenceAr: `${activeDrill.connectedSpeechTipAr}`,
      sourceType: 'sentences',
      sourceTitle: `استوديو الترديد: ${activeDrill.titleAr}`,
      sourceUrl: '/shadowing',
      tags: ['shadowing', activeDrill.track, activeDrill.level],
    });
    emitStorageSync();
    setNotice('تم حفظ الجملة في مكتبتك والمراجعة الذكية!');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Headphones className="w-6 h-6 text-[var(--primary)]" />
            <span>استوديو الاستماع والـ Shadowing Studio</span>
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            اسمع الأول بدون نص (Blind Listening)، قسّم الجملة الطويلة لمقاطع، لاحظ ربط الكلام (Connected Speech)، وسجّل صوتك للمقارنة.
          </p>
        </div>
        <Badge tone="primary">{SHADOWING_DRILLS.length} تمرين نطق وربط جمل</Badge>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['all', ...CEFR_LEVELS] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                levelFilter === lvl
                  ? 'bg-[var(--primary)] text-white border-[var(--primary)]'
                  : 'bg-[var(--surface)] border-[var(--border)] hover:bg-[var(--surface-muted)]'
              }`}
            >
              {lvl === 'all' ? 'كل المستويات' : `مستوى ${lvl}`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAccent(accent === 'en-US' ? 'en-GB' : 'en-US')}
            className="px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-en font-semibold cursor-pointer"
          >
            {accent === 'en-US' ? 'US (Default)' : 'UK'}
          </button>
          <button
            type="button"
            onClick={cycleRate}
            className="px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-en font-semibold cursor-pointer"
          >
            السرعة: {rate}x
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Drills Picker */}
        <Card className="lg:col-span-4 p-3 space-y-2 max-h-[65vh] overflow-y-auto">
          {filteredDrills.map((d) => {
            const active = d.id === activeDrill.id;
            const done = practicedIds.includes(d.id);
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setSelectedId(d.id);
                  setNotice(null);
                }}
                className={`w-full text-right p-3 rounded-xl border text-[var(--text)] transition cursor-pointer space-y-1 ${
                  active
                    ? 'border-[var(--primary)] bg-[var(--primary)]/15'
                    : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Badge tone="primary">{d.level}</Badge>
                    <span className="text-[10px] text-[var(--text-muted)]">
                      {LEARNING_GOALS_META[d.track].labelAr}
                    </span>
                  </div>
                  {done && <CheckCircle2 className="w-4 h-4 text-[var(--emerald)]" />}
                </div>
                <p className="text-xs font-bold">{d.titleAr}</p>
              </button>
            );
          })}
        </Card>

        {/* Active Shadowing Workspace */}
        <div className="lg:col-span-8 space-y-4">
          <Card className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge tone="primary">{activeDrill.level}</Badge>
                  <Badge>{LEARNING_GOALS_META[activeDrill.track].labelAr}</Badge>
                </div>
                <h2 className="text-lg sm:text-xl font-bold">{activeDrill.titleAr}</h2>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setBlindListening((b) => !b)}
                aria-pressed={blindListening}
              >
                {blindListening ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                <span>{blindListening ? 'إظهار النص (المحاولة تمت)' : 'وضع الاستماع الأعمى (إخفاء النص)'}</span>
              </Button>
            </div>

            {/* Playback controls */}
            <div className="p-4 rounded-2xl bg-[var(--surface-muted)] space-y-3">
              {blindListening ? (
                <div className="py-4 text-center space-y-2">
                  <p className="text-sm font-bold text-[var(--primary)]">
                    وضع الاستماع بدون نص شغّال — ركّز بودانك وحاول تلقط الكلام الأول!
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    اسمع الجملة بالسرعة الهادية 0.75x ثم 1x قبل ما تكشف النص.
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <EnText className="text-base sm:text-lg font-bold block leading-relaxed">
                    {activeDrill.fullTextEn}
                  </EnText>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)]">{activeDrill.fullTextAr}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <Button size="sm" onClick={playFullDrill}>
                  <Volume2 className="w-4 h-4" />
                  <span>اسمع الجملة كاملة</span>
                </Button>
                <Button variant="outline" size="sm" onClick={playChunksQueue}>
                  <Layers className="w-4 h-4" />
                  <span>تشغيل متقطع جزء بجزء في المشغل</span>
                </Button>
                <Button variant="outline" size="sm" onClick={() => void saveToLibrary()}>
                  <Bookmark className="w-4 h-4" />
                  <span>احفظ للمراجعة</span>
                </Button>
              </div>
            </div>

            {/* Chunk-by-chunk rhythm drill */}
            {!blindListening && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-[var(--text-muted)]">
                  تقسيم الإيقاع (اضغط على كل جزء وردد وراه فورًا):
                </p>
                <div className="grid sm:grid-cols-3 gap-2">
                  {activeDrill.chunks.map((chunk, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() =>
                        playTrack({
                          id: `${activeDrill.id}_c_${i}`,
                          title: chunk.en,
                          subtitle: chunk.arHint,
                          textEn: chunk.en,
                          sourceType: 'sentence',
                        })
                      }
                      className="p-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)] text-left transition cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-[var(--primary)] font-bold">جزء {i + 1}</span>
                        <Volume2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                      </div>
                      <EnText className="text-xs sm:text-sm font-semibold block">{chunk.en}</EnText>
                      <p className="text-[11px] text-[var(--text-muted)] text-right">{chunk.arHint}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Connected Speech & Word Stress Notes */}
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
                <p className="font-bold text-[var(--primary)] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>ربط الكلام (Connected Speech)</span>
                </p>
                <p className="text-[var(--text-muted)] leading-relaxed">{activeDrill.connectedSpeechTipAr}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
                <p className="font-bold text-[var(--emerald)]">الشدة والإيقاع (Word Stress)</p>
                <p className="text-[var(--text-muted)] leading-relaxed">{activeDrill.wordStressNoteAr}</p>
              </div>
            </div>

            {notice && (
              <div className="p-3 rounded-xl bg-[var(--emerald-soft)] text-[var(--emerald)] text-xs font-medium">
                {notice}
              </div>
            )}

            <div className="flex justify-end">
              <Button variant="emerald" onClick={() => void markDrillDone()}>
                <CheckCircle2 className="w-4 h-4" />
                <span>أتممت الترديد 3 مرات (+25 XP)</span>
              </Button>
            </div>
          </Card>

          {/* Local Recording Comparison (Honest, Zero fake scores) */}
          <VoicePracticeWidget
            targetText={
              blindListening
                ? 'Blind Listening active — repeat from memory before revealing text.'
                : activeDrill.fullTextEn
            }
            label="سجّل صوتك لنفس الجملة وقارن بنفسك"
          />
        </div>
      </div>
    </div>
  );
}
