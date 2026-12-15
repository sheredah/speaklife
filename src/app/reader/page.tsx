'use client';

import Link from 'next/link';
import {
  Bookmark,
  BookmarkCheck,
  FileText,
  Headphones,
  Volume2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ALL_VOCABULARY, getVocabByLemma } from '@/content/registry';
import { tokenizeInteractiveText } from '@/engines/text-reader-engine';
import { useAudio } from '@/components/audio/AudioProvider';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { EnText } from '@/components/ui/EnText';
import { emitStorageSync, useSavedItems } from '@/storage/hooks';
import { saveItemToLibrary } from '@/storage/repositories';

const SAMPLE_TEXTS = [
  {
    id: 'it_note',
    label: 'مذكرة فحص شبكة وIT',
    text: 'Users on the second floor are experiencing high latency and intermittent VPN disconnects. First, check the Ethernet cable and verify whether the local network can ping external servers. If IP reachability works while websites fail, troubleshoot the DNS server settings and document your findings in the ticket.',
  },
  {
    id: 'work_email',
    label: 'إيميل تحديث شغل لمديرك',
    text: 'Good morning! I finished the weekly report and attached the updated files for your feedback. Unfortunately, we noticed a minor delay on the firewall audit due to pending vendor permissions. Let me know if you are available at 3 PM to review our priorities.',
  },
  {
    id: 'daily_story',
    label: 'روتين ومذاكرة يومية',
    text: 'I wake up early and spend fifteen minutes practicing English before work. Consistent daily effort helps you improve faster and feel more confident during interviews and real conversations.',
  },
];

interface SelectedTokenState {
  word: string;
  resolvedLemma?: string;
  sentenceText: string;
}

export default function InteractiveReaderPage() {
  const [rawText, setRawText] = useState(SAMPLE_TEXTS[0].text);
  const [selected, setSelected] = useState<SelectedTokenState | null>(null);
  const [customMeaning, setCustomMeaning] = useState('');
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const { playTrack, playQueue } = useAudio();
  const { items: savedItems } = useSavedItems();

  const savedWordKeys = useMemo(() => {
    const set = new Set<string>();
    for (const item of savedItems) {
      set.add(item.textEn.trim().toLowerCase());
    }
    return set;
  }, [savedItems]);

  const parsedSentences = useMemo(
    () => tokenizeInteractiveText(rawText, ALL_VOCABULARY),
    [rawText]
  );

  const selectedEntry = useMemo(
    () => (selected?.resolvedLemma ? getVocabByLemma(selected.resolvedLemma) : undefined),
    [selected]
  );

  function handleSelectToken(word: string, resolvedLemma: string | undefined, sentenceText: string) {
    setSelected({ word, resolvedLemma, sentenceText });
    setCustomMeaning('');
    setSaveNotice(null);
  }

  async function handleSaveFromReader() {
    if (!selected) return;
    const textEn = selectedEntry ? selectedEntry.headword : selected.word.toLowerCase();
    const textAr = selectedEntry
      ? selectedEntry.arabicEgyptian
      : customMeaning.trim() || 'كلمة محفوظة من القارئ التفاعلي (أضف معناها من مكتبتك)';

    await saveItemToLibrary({
      type: 'word',
      refId: selectedEntry?.id,
      textEn,
      textAr,
      cefr: selectedEntry?.cefr,
      ipa: selectedEntry?.ipa,
      contextSentenceEn: selected.sentenceText,
      sourceType: 'reader',
      sourceTitle: 'القارئ التفاعلي للنصوص',
      sourceUrl: '/reader',
      tags: ['reader', ...(selectedEntry ? [selectedEntry.cefr] : [])],
    });
    emitStorageSync();
    setSaveNotice(`تم حفظ "${textEn}" مع جملتها الأصلية في مكتبتك!`);
  }

  function handlePlayAllSentences() {
    if (!parsedSentences.length) return;
    playQueue(
      parsedSentences.map((s, idx) => ({
        id: `reader_${idx}`,
        title: s.text,
        subtitle: `جملة ${idx + 1} من ${parsedSentences.length}`,
        textEn: s.text,
        sourceType: 'reader',
      })),
      0
    );
  }

  const isSelectedSaved = selected
    ? savedWordKeys.has((selectedEntry?.headword ?? selected.word).toLowerCase())
    : false;

  const popoverCard = selected && (
    <Card className="p-4 sm:p-5 space-y-3 border-2 border-[var(--primary)]/30 shadow-lg">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <EnText className="text-xl font-bold">{selected.word}</EnText>
            {selectedEntry && <Badge tone="primary">{selectedEntry.cefr}</Badge>}
            {selectedEntry && <Badge>{selectedEntry.pos}</Badge>}
          </div>
          {selectedEntry && (
            <EnText mono className="text-xs text-[var(--text-muted)] block mt-0.5">
              {selectedEntry.headword} · {selectedEntry.ipa}
            </EnText>
          )}
        </div>
        <button
          type="button"
          onClick={() => setSelected(null)}
          aria-label="إغلاق بطاقة الكلمة"
          className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {selectedEntry ? (
        <div className="space-y-2">
          <p className="text-base font-bold text-[var(--primary)]">{selectedEntry.arabicEgyptian}</p>
          <EnText className="text-xs text-[var(--text-muted)] block">
            {selectedEntry.simpleEnglishDef}
          </EnText>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-xs text-[var(--amber)] font-medium">
            الكلمة دي لسه مش في قاموس البداية — تقدر تسمع نطقها وتحفظها مع معناها وجملتها الأصلية في مكتبتك!
          </p>
          <input
            type="text"
            value={customMeaning}
            onChange={(e) => setCustomMeaning(e.target.value)}
            placeholder="اكتب معناها بالعربي (اختياري)..."
            className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs"
          />
        </div>
      )}

      <div className="p-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
        <span className="text-[11px] font-semibold text-[var(--text-muted)] block">
          الجملة الأصلية اللي هتتحفظ معاها:
        </span>
        <EnText className="text-xs block">{selected.sentenceText}</EnText>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            playTrack({
              id: `rdr_word_${selected.word}`,
              title: selectedEntry?.headword ?? selected.word,
              subtitle: selectedEntry?.arabicEgyptian ?? 'من القارئ التفاعلي',
              textEn: selectedEntry?.headword ?? selected.word,
              sourceType: 'word',
            })
          }
        >
          <Volume2 className="w-4 h-4 text-[var(--primary)]" />
          <span>نطق الكلمة</span>
        </Button>

        <Button
          size="sm"
          variant={isSelectedSaved ? 'emerald' : 'primary'}
          onClick={() => void handleSaveFromReader()}
        >
          {isSelectedSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          <span>{isSelectedSaved ? 'محفوظة (تحديث السياق)' : 'احفظ مع الجملة الأصلية'}</span>
        </Button>

        {selectedEntry && (
          <Link
            href={`/vocabulary/${selectedEntry.lemma}`}
            className="text-xs text-[var(--primary)] hover:underline"
          >
            افتح درس الكلمة ←
          </Link>
        )}
      </div>

      {saveNotice && (
        <p className="text-xs font-medium text-[var(--emerald)]">{saveNotice}</p>
      )}
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6 text-[var(--primary)]" />
          <span>القارئ التفاعلي للنصوص</span>
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          الزق أي نص إنجليزي (إيميل شغل، مقال تقني، قصة) — اضغط على أي كلمة عشان تسمعها وتعرف معناها وتحفظها مع جملتها الأصلية.
        </p>
      </div>

      {/* Input Area + Sample Presets */}
      <Card className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--text-muted)]">جرّب نصوص جاهزة أو الصق نصك:</span>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_TEXTS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setRawText(s.text);
                  setSelected(null);
                }}
                className="text-xs px-3 py-1 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] hover:border-[var(--primary)] cursor-pointer transition"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          dir="ltr"
          rows={4}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="Paste any English text here..."
          className="w-full p-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] font-en text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[var(--text-muted)]">
            عدد الجمل: {parsedSentences.length} · الكلمات المحفوظة سابقًا بيظهر تحتها خط متقطع.
          </span>
          <div className="flex items-center gap-2">
            {rawText && (
              <Button variant="ghost" size="sm" onClick={() => setRawText('')}>
                مسح النص
              </Button>
            )}
            <Button
              size="sm"
              variant="primary"
              disabled={!parsedSentences.length}
              onClick={handlePlayAllSentences}
            >
              <Headphones className="w-4 h-4" />
              <span>شغّل النص كله في المشغل</span>
            </Button>
          </div>
        </div>
      </Card>

      {/* Interactive Sentences + Sticky Side Inspection */}
      {parsedSentences.length === 0 ? (
        <EmptyState
          title="اكتب أو الصق أي نص إنجليزي فوق"
          description="أول ما تحط النص هيتقسّم لجمل وكلمات تفاعلية تقدر تضغط عليها وتسمعها وتحفظها."
          action={
            <Button onClick={() => setRawText(SAMPLE_TEXTS[0].text)}>حمّل نص تجريبي</Button>
          }
          backHref="/dashboard"
          backLabel="رجوع للرئيسية"
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            {parsedSentences.map((sentence, idx) => (
              <Card key={sentence.id} className="p-4 flex items-start justify-between gap-3">
                <div dir="ltr" className="[unicode-bidi:isolate] font-en text-base leading-loose flex-1">
                  {sentence.tokens.map((tok, tIdx) => {
                    if (!tok.isWord) {
                      return <span key={tIdx}>{tok.raw}</span>;
                    }
                    const isSaved =
                      savedWordKeys.has(tok.word.toLowerCase()) ||
                      (tok.resolvedLemma ? savedWordKeys.has(tok.resolvedLemma) : false);
                    const isActive =
                      selected?.word.toLowerCase() === tok.word.toLowerCase() &&
                      selected?.sentenceText === sentence.text;
                    return (
                      <button
                        key={tIdx}
                        type="button"
                        onClick={() => handleSelectToken(tok.word, tok.resolvedLemma, sentence.text)}
                        className={`inline px-0.5 rounded transition cursor-pointer ${
                          isActive
                            ? 'bg-[var(--primary)] text-white'
                            : isSaved
                            ? 'underline decoration-dotted decoration-2 decoration-[var(--emerald)] underline-offset-4 hover:bg-[var(--primary)]/12'
                            : tok.resolvedLemma
                            ? 'hover:bg-[var(--primary)]/12 hover:text-[var(--primary)]'
                            : 'hover:bg-[var(--surface-muted)]'
                        }`}
                      >
                        {tok.raw}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  aria-label={`استمع للجملة ${idx + 1}`}
                  onClick={() =>
                    playTrack({
                      id: sentence.id,
                      title: sentence.text,
                      subtitle: `جملة ${idx + 1}`,
                      textEn: sentence.text,
                      sourceType: 'reader',
                    })
                  }
                  className="p-2 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
                >
                  <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                </button>
              </Card>
            ))}
          </div>

          {/* Desktop sticky side panel (zero overlap!) */}
          <div className="hidden lg:block lg:col-span-5 sticky top-20">
            {popoverCard ?? (
              <Card className="p-6 text-center space-y-2 border-dashed">
                <p className="text-sm font-bold">اضغط على أي كلمة إنجليزية في النص</p>
                <p className="text-xs text-[var(--text-muted)]">
                  هيظهرلك هنا معناها بالمصري ونطقها ومستواها وتقدر تحفظها مع جملتها الأصلية بضغطة واحدة.
                </p>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Mobile inline/sheet popover cleanly above bottom nav AND mini audio player */}
      {selected && (
        <div
          style={{
            bottom: 'calc(4.5rem + var(--mini-player-offset, 0px))',
            maxHeight: 'calc(100dvh - 10rem - var(--mini-player-offset, 0px))',
          }}
          className="lg:hidden fixed inset-x-3 z-40 overflow-y-auto rounded-2xl shadow-2xl"
        >
          {popoverCard}
        </div>
      )}
    </div>
  );
}
