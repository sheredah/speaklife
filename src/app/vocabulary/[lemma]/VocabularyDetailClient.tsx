'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Check,
  Compass,
  PenLine,
  Volume2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { getSituationBySlug, getVocabByLemma } from '@/content/registry';
import { useAudio } from '@/components/audio/AudioProvider';
import { VoicePracticeWidget } from '@/components/audio/VoicePracticeWidget';
import { BackBar } from '@/components/ui/BackBar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { EnText } from '@/components/ui/EnText';
import { WordVisual } from '@/components/vocab/WordVisual';
import { emitStorageSync, useSavedItems } from '@/storage/hooks';
import { saveItemToLibrary } from '@/storage/repositories';

export default function VocabularyDetailPage() {
  const params = useParams<{ lemma: string }>();
  const lemma = typeof params?.lemma === 'string' ? decodeURIComponent(params.lemma) : '';
  const entry = getVocabByLemma(lemma);

  const { playTrack } = useAudio();
  const { items: savedItems } = useSavedItems();

  const [userSentence, setUserSentence] = useState('');
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  const existingSaved = useMemo(
    () =>
      entry
        ? savedItems.find(
            (i) => i.refId === entry.id || i.textEn.toLowerCase() === entry.headword.toLowerCase()
          )
        : undefined,
    [entry, savedItems]
  );

  if (!entry) {
    return (
      <EmptyState
        title="الكلمة غير موجودة"
        description="ملقيناش الكلمة دي في قاموس البداية حاليًا."
        backHref="/vocabulary"
        backLabel="رجوع لأكاديمية الكلمات"
      />
    );
  }

  async function handleSaveWord(customSentence?: string) {
    if (!entry) return;
    await saveItemToLibrary({
      type: 'word',
      refId: entry.id,
      textEn: entry.headword,
      textAr: entry.arabicEgyptian,
      cefr: entry.cefr,
      ipa: entry.ipa,
      contextSentenceEn: entry.example.en,
      contextSentenceAr: entry.example.ar,
      userSentenceEn: customSentence?.trim() || undefined,
      sourceType: 'vocabulary',
      sourceTitle: `كلمة: ${entry.headword}`,
      sourceUrl: `/vocabulary/${entry.lemma}`,
      tags: [entry.cefr, entry.pos, ...entry.topics],
    });
    emitStorageSync();
    setSavedFeedback(
      customSentence?.trim()
        ? 'تم حفظ الكلمة مع جملتك الشخصية في مكتبتك!'
        : 'تم حفظ الكلمة بسياقها في مكتبتك!'
    );
  }

  return (
    <div className="space-y-6">
      <BackBar
        href="/vocabulary"
        label="أكاديمية الكلمات"
        rightSlot={
          <Button
            variant={existingSaved ? 'emerald' : 'primary'}
            size="sm"
            onClick={() => void handleSaveWord()}
          >
            {existingSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            <span>{existingSaved ? 'محفوظة في مكتبتك' : 'احفظ للمراجعة'}</span>
          </Button>
        }
      />

      {savedFeedback && (
        <div className="p-3 rounded-xl bg-[var(--emerald-soft)] text-[var(--emerald)] text-sm font-medium flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{savedFeedback}</span>
        </div>
      )}

      {/* Top Hero Card */}
      <Card className="p-5 sm:p-6 space-y-5">
        <div className="grid md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-7 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge tone="primary">{entry.cefr}</Badge>
              <Badge>{entry.pos}</Badge>
              <Badge>{entry.register}</Badge>
            </div>

            <div className="flex items-baseline gap-3 flex-wrap">
              <EnText className="text-3xl sm:text-4xl font-bold">{entry.headword}</EnText>
              <EnText mono className="text-sm text-[var(--text-muted)]">
                {entry.ipa}
              </EnText>
            </div>

            <p className="text-lg font-bold text-[var(--primary)]">{entry.arabicEgyptian}</p>
            <EnText className="text-sm text-[var(--text-muted)] block">
              {entry.simpleEnglishDef}
            </EnText>

            {/* US & UK Audio */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  playTrack(
                    {
                      id: `${entry.id}_us`,
                      title: entry.headword,
                      subtitle: `US · ${entry.arabicEgyptian}`,
                      textEn: entry.headword,
                      audioUrlUs: entry.audio.us,
                      sourceType: 'word',
                    },
                    'en-US'
                  )
                }
              >
                <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                <span>نطق أمريكي (US)</span>
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  playTrack(
                    {
                      id: `${entry.id}_uk`,
                      title: entry.headword,
                      subtitle: `UK · ${entry.arabicEgyptian}`,
                      textEn: entry.headword,
                      audioUrlUk: entry.audio.uk,
                      sourceType: 'word',
                    },
                    'en-GB'
                  )
                }
              >
                <Volume2 className="w-4 h-4 text-[var(--emerald)]" />
                <span>نطق بريطاني (UK)</span>
              </Button>
            </div>
          </div>

          <div className="md:col-span-5">
            <WordVisual visual={entry.visual} headword={entry.headword} />
          </div>
        </div>

        {/* Main Example */}
        <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-[var(--text-muted)]">مثال طبيعي في السياق</span>
            <EnText className="text-base font-semibold block">{entry.example.en}</EnText>
            <p className="text-sm text-[var(--text-muted)]">{entry.example.ar}</p>
          </div>
          <button
            type="button"
            aria-label="اسمع المثال"
            onClick={() =>
              playTrack({
                id: `${entry.id}_ex`,
                title: entry.example.en,
                subtitle: entry.example.ar,
                textEn: entry.example.en,
                sourceType: 'sentence',
              })
            }
            className="p-2 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer shrink-0"
          >
            <Volume2 className="w-4 h-4 text-[var(--primary)]" />
          </button>
        </div>

        {/* Extra Senses */}
        {entry.extraSenses.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-sm font-bold">معاني إضافية مهمة للكلمة:</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {entry.extraSenses.map((s, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] space-y-1">
                  <p className="text-xs font-bold text-[var(--primary)]">{s.meaningAr}</p>
                  <EnText className="text-xs block font-medium">{s.exampleEn}</EnText>
                  <p className="text-[11px] text-[var(--text-muted)]">{s.exampleAr}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Collocations, Word Family, Synonyms, Confusables */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-5 space-y-3">
          <h2 className="font-bold text-sm">كلمات بتيجي معاها (Collocations)</h2>
          <div className="flex flex-wrap gap-2">
            {entry.collocations.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() =>
                  playTrack({
                    id: `${entry.id}_${c}`,
                    title: c,
                    textEn: c,
                    sourceType: 'sentence',
                  })
                }
                className="px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--primary)] text-xs font-en font-medium cursor-pointer inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-3 h-3 text-[var(--primary)]" />
                <EnText>{c}</EnText>
              </button>
            ))}
          </div>

          {entry.wordFamily.length > 0 && (
            <div className="pt-3 border-t border-[var(--border)] space-y-2">
              <h3 className="font-bold text-sm">عائلة الكلمة (Word Family)</h3>
              <div className="flex flex-wrap gap-2">
                {entry.wordFamily.map((wf) => (
                  <div
                    key={wf.word}
                    className="px-3 py-1.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs"
                  >
                    <EnText className="font-bold">{wf.word}</EnText>{' '}
                    <span className="text-[var(--text-muted)]">({wf.pos}) — {wf.ar}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {entry.inflections.length > 0 && (
            <p className="text-xs text-[var(--text-muted)] pt-2">
              <strong>التصريفات لنفس الكلمة:</strong>{' '}
              <EnText>{entry.inflections.join(' · ')}</EnText>
            </p>
          )}
        </Card>

        <Card className="p-5 space-y-3">
          {entry.synonyms.length > 0 && (
            <div className="space-y-2">
              <h2 className="font-bold text-sm">مرادفات والفرق الدقيق بينها</h2>
              {entry.synonyms.map((syn) => (
                <div key={syn.word} className="text-xs p-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                  <EnText className="font-bold text-[var(--primary)]">{syn.word}</EnText>
                  <span className="text-[var(--text-muted)]"> — {syn.diffAr}</span>
                </div>
              ))}
            </div>
          )}

          {entry.antonyms.length > 0 && (
            <p className="text-xs">
              <strong>العكس:</strong> <EnText className="font-semibold">{entry.antonyms.join(', ')}</EnText>
            </p>
          )}

          {entry.confusableWords.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[var(--border)]">
              <h3 className="font-bold text-sm text-[var(--amber)]">كلمات متشابهة بتلخبط</h3>
              {entry.confusableWords.map((cw) => (
                <div key={cw.word} className="text-xs p-2.5 rounded-xl bg-[var(--amber-soft)]/50 border border-[var(--amber)]/25">
                  <EnText className="font-bold">{cw.word}</EnText>: {cw.diffAr}
                </div>
              ))}
            </div>
          )}

          {entry.commonMistakes.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[var(--border)]">
              <h3 className="font-bold text-sm text-[var(--rose)] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>أخطاء شائعة تجنبها</span>
              </h3>
              {entry.commonMistakes.map((m, idx) => (
                <div key={idx} className="text-xs p-2.5 rounded-xl bg-[var(--rose-soft)]/50 border border-[var(--rose)]/25 space-y-1">
                  <p>
                    <span className="text-[var(--rose)] font-semibold">غلط: </span>
                    <EnText className="line-through">{m.wrong}</EnText>
                  </p>
                  <p>
                    <span className="text-[var(--emerald)] font-semibold">صح: </span>
                    <EnText className="font-semibold">{m.right}</EnText>
                  </p>
                  <p className="text-[var(--text-muted)]">{m.whyAr}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Write Your Own Sentence + Voice Practice */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-5 space-y-3">
          <h2 className="font-bold text-sm flex items-center gap-2">
            <PenLine className="w-4 h-4 text-[var(--primary)]" />
            <span>طبّق فورًا: اكتب جملة فيها «<EnText>{entry.headword}</EnText>»</span>
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            كتابة جملة من حياتك بتثبّت الكلمة أسرع 3 مرات، وهتتحفظ مع الكلمة في مكتبتك.
          </p>
          <textarea
            dir="ltr"
            rows={3}
            value={userSentence || existingSaved?.userSentenceEn || ''}
            onChange={(e) => setUserSentence(e.target.value)}
            placeholder={`Example: I use ${entry.headword} when...`}
            className="w-full p-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] font-en text-sm"
          />
          <Button
            size="sm"
            disabled={!(userSentence || existingSaved?.userSentenceEn || '').trim()}
            onClick={() => void handleSaveWord(userSentence || existingSaved?.userSentenceEn)}
          >
            احفظ الكلمة مع جملتي
          </Button>
        </Card>

        <VoicePracticeWidget
          targetText={entry.example.en}
          label="سجّل صوتك وإنت بتنطق المثال وقارنه بالأصلي"
        />
      </div>

      {/* Related Real-Life Situations */}
      {entry.relatedSituationSlugs.length > 0 && (
        <Card className="p-5 space-y-3">
          <h2 className="font-bold text-sm flex items-center gap-2">
            <Compass className="w-4 h-4 text-[var(--primary)]" />
            <span>مواقف حقيقية بتتقال فيها الكلمة دي</span>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {entry.relatedSituationSlugs.map((slug) => {
              const sit = getSituationBySlug(slug);
              if (!sit) return null;
              return (
                <Link
                  key={slug}
                  href={`/situations/${slug}`}
                  className="p-3.5 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] bg-[var(--bg)]/60 transition block"
                >
                  <p className="font-bold text-sm">{sit.titleAr}</p>
                  <EnText className="text-xs text-[var(--primary)]">{sit.titleEn}</EnText>
                </Link>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
