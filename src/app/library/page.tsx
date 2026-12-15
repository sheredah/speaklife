'use client';

import Link from 'next/link';
import {
  Bookmark,
  Brain,
  CheckCircle2,
  Download,
  HardDrive,
  Headphones,
  RotateCw,
  Search,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  exportLibraryToAnkiTxt,
  exportLibraryToCsv,
  exportLibraryToJson,
} from '@/engines/export-engine';
import { getDueItems } from '@/engines/srs-engine';
import { useAudio } from '@/components/audio/AudioProvider';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { EnText } from '@/components/ui/EnText';
import { Modal } from '@/components/ui/Modal';
import type { SavedLibraryItem } from '@/storage/db';
import { emitStorageSync, useSavedItems } from '@/storage/hooks';
import {
  exportFullBackupJson,
  importFullBackupJson,
  removeSavedItem,
  updateSavedItem,
} from '@/storage/repositories';

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const MASTERY_LABELS: Record<SavedLibraryItem['mastery'], string> = {
  new: 'جديدة',
  learning: 'بتدرّب عليها',
  mastered: 'أتقنتها',
};

export default function PersonalLibraryPage() {
  const { items, loading } = useSavedItems();
  const { playTrack, playQueue } = useAudio();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | SavedLibraryItem['type']>('all');
  const [masteryFilter, setMasteryFilter] = useState<'all' | SavedLibraryItem['mastery']>('all');

  // Flashcard quick review modal
  const [reviewOpen, setReviewOpen] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [storageInfo, setStorageInfo] = useState<string | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const dueCount = useMemo(() => getDueItems(items).length, [items]);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
      void navigator.storage
        .estimate()
        .then((est) => {
          const usedMb = ((est.usage ?? 0) / (1024 * 1024)).toFixed(2);
          const quotaMb = Math.round((est.quota ?? 0) / (1024 * 1024));
          setStorageInfo(`المستخدم محليًا في متصفحك: ${usedMb} MB من إجمالي ${quotaMb} MB متاحة أوفلاين.`);
        })
        .catch(() => {
          // ignore
        });
    }
  }, [items.length]);

  async function handleFullBackup() {
    const json = await exportFullBackupJson();
    triggerDownload('speaklife-full-backup.json', json, 'application/json');
    setBackupNotice('تم تنزيل نسخة احتياطية كاملة لكل كلماتك وتقدمك!');
  }

  async function handleRestoreFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importFullBackupJson(text);
      emitStorageSync();
      setBackupNotice(`تم استيراد ${res.importedItems} عنصر واستعادة بياناتك بنجاح!`);
    } catch {
      setBackupNotice('ملف النسخة الاحتياطية غير صالح.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (masteryFilter !== 'all' && item.mastery !== masteryFilter) return false;
      if (!q) return true;
      return (
        item.textEn.toLowerCase().includes(q) ||
        item.textAr.toLowerCase().includes(q) ||
        item.contextSentenceEn.toLowerCase().includes(q)
      );
    });
  }, [items, search, typeFilter, masteryFilter]);

  function playLibraryQueue() {
    if (!filtered.length) return;
    playQueue(
      filtered.map((item) => ({
        id: item.id,
        title: item.textEn,
        subtitle: `${item.textAr} · ${item.contextSentenceEn}`,
        textEn:
          item.contextSentenceEn && item.contextSentenceEn !== item.textEn
            ? `${item.textEn}. ${item.contextSentenceEn}`
            : item.textEn,
        sourceType: 'library',
      })),
      0
    );
  }

  async function cycleMastery(item: SavedLibraryItem) {
    const next: SavedLibraryItem['mastery'] =
      item.mastery === 'new' ? 'learning' : item.mastery === 'learning' ? 'mastered' : 'new';
    await updateSavedItem(item.id, { mastery: next });
    emitStorageSync();
  }

  async function handleDelete(id: string) {
    await removeSavedItem(id);
    emitStorageSync();
  }

  const reviewCard = filtered[cardIdx];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-[var(--primary)]" />
            <span>مكتبتي الشخصية (My English Library)</span>
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            كل كلمة أو جملة بتحفظها من أي مكان في المنصة بتفضل محتفظة بسياقها وجملتها الأصلية ومصدرها.
          </p>
        </div>

        {items.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/review"
              className="px-3.5 py-2 rounded-xl bg-[var(--amber-soft)] text-[var(--amber)] border border-[var(--amber)]/30 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <Brain className="w-4 h-4" />
              <span>المراجعة الذكية (مستحق الآن: {dueCount})</span>
            </Link>
            <Button size="sm" variant="primary" onClick={playLibraryQueue}>
              <Headphones className="w-4 h-4" />
              <span>شغّل قائمتي في المشغل</span>
            </Button>
            <Button
              size="sm"
              variant="emerald"
              onClick={() => {
                setCardIdx(0);
                setFlipped(false);
                setReviewOpen(true);
              }}
            >
              <RotateCw className="w-4 h-4" />
              <span>مراجعة Flashcards</span>
            </Button>
          </div>
        )}
      </div>

      {/* Offline PWA & Full Local Backup Card */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-bold flex items-center gap-1.5">
            <HardDrive className="w-4 h-4 text-[var(--primary)]" />
            <span>التخزين المحلي والأوفلاين (PWA + Backup)</span>
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            {storageInfo ?? 'بياناتك محفوظة محليًا بالكامل في IndexedDB وتعمل بدون إنترنت بعد أول فتح.'}
          </p>
          {backupNotice && <p className="text-xs font-semibold text-[var(--emerald)]">{backupNotice}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => void handleFullBackup()}>
            <Download className="w-3.5 h-3.5" />
            <span>نسخة احتياطية كاملة</span>
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={(e) => void handleRestoreFile(e)}
            className="hidden"
          />
          <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="w-3.5 h-3.5" />
            <span>استعادة نسخة</span>
          </Button>
        </div>
      </Card>

      {loading ? (
        <Card className="p-8 text-center text-sm text-[var(--text-muted)]">جاري تحميل مكتبتك...</Card>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="w-6 h-6" />}
          title="مكتبتك الشخصية لسه فاضية"
          description="احفظ كلمات أو جمل من المواقف أو القارئ التفاعلي أو أكاديمية الكلمات، وهتلاقيها هنا بسياقها الأصلي جاهزة للمراجعة والتشغيل والتصدير."
          action={
            <div className="flex flex-wrap gap-2 justify-center">
              <Link
                href="/reader"
                className="px-4 py-2 rounded-xl bg-[var(--primary)] text-white text-sm font-medium"
              >
                جرّب القارئ التفاعلي
              </Link>
              <Link
                href="/situations"
                className="px-4 py-2 rounded-xl border border-[var(--border)] text-sm font-medium"
              >
                تصفح المواقف
              </Link>
            </div>
          }
          backHref="/dashboard"
          backLabel="رجوع للرئيسية"
        />
      ) : (
        <>
          <Card className="p-4 space-y-3">
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث في كلماتك وجملك المحفوظة..."
                  className="w-full pr-9 pl-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
                />
              </div>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'all' | SavedLibraryItem['type'])}
                aria-label="فلتر النوع"
                className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              >
                <option value="all">كل الأنواع</option>
                <option value="word">كلمات</option>
                <option value="sentence">جمل</option>
                <option value="expression">تعبيرات</option>
                <option value="phrase">جمل إنقاذ</option>
              </select>

              <select
                value={masteryFilter}
                onChange={(e) =>
                  setMasteryFilter(e.target.value as 'all' | SavedLibraryItem['mastery'])
                }
                aria-label="فلتر الإتقان"
                className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm"
              >
                <option value="all">كل حالات الإتقان</option>
                <option value="new">جديدة</option>
                <option value="learning">بتدرّب عليها</option>
                <option value="mastered">أتقنتها</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border)]">
              <span className="text-xs text-[var(--text-muted)]">
                العناصر المعروضة: {filtered.length} من {items.length}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    triggerDownload(
                      'speaklife-anki.txt',
                      exportLibraryToAnkiTxt(filtered),
                      'text/plain;charset=utf-8'
                    )
                  }
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تصدير Anki .txt</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    triggerDownload(
                      'speaklife-library.csv',
                      exportLibraryToCsv(filtered),
                      'text/csv;charset=utf-8'
                    )
                  }
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    triggerDownload(
                      'speaklife-library.json',
                      exportLibraryToJson(filtered),
                      'application/json'
                    )
                  }
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>JSON</span>
                </Button>
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            {filtered.map((item) => (
              <Card key={item.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <EnText className="text-lg font-bold">{item.textEn}</EnText>
                      {item.cefr && <Badge tone="primary">{item.cefr}</Badge>}
                      {item.ipa && (
                        <EnText mono className="text-xs text-[var(--text-muted)]">
                          {item.ipa}
                        </EnText>
                      )}
                      <button
                        type="button"
                        onClick={() => void cycleMastery(item)}
                        className="cursor-pointer"
                        title="اضغط لتغيير حالة الإتقان"
                      >
                        <Badge
                          tone={
                            item.mastery === 'mastered'
                              ? 'emerald'
                              : item.mastery === 'learning'
                              ? 'amber'
                              : 'neutral'
                          }
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{MASTERY_LABELS[item.mastery]}</span>
                        </Badge>
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-[var(--primary)]">{item.textAr}</p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label={`تشغيل ${item.textEn}`}
                      onClick={() =>
                        playTrack({
                          id: item.id,
                          title: item.textEn,
                          subtitle: item.textAr,
                          textEn: item.contextSentenceEn || item.textEn,
                          sourceType: 'library',
                        })
                      }
                      className="p-2 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4 text-[var(--primary)]" />
                    </button>
                    <button
                      type="button"
                      aria-label={`حذف ${item.textEn}`}
                      onClick={() => void handleDelete(item.id)}
                      className="p-2 rounded-xl border border-[var(--border)] hover:bg-[var(--rose-soft)] hover:text-[var(--rose)] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Preserved Original Context Sentence */}
                <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)] block">
                    السياق الأصلي المحفوظ معاه:
                  </span>
                  <EnText className="text-sm block">{item.contextSentenceEn}</EnText>
                  {item.contextSentenceAr && (
                    <p className="text-xs text-[var(--text-muted)]">{item.contextSentenceAr}</p>
                  )}
                </div>

                {item.userSentenceEn && (
                  <div className="p-2.5 rounded-xl bg-[var(--emerald-soft)]/50 border border-[var(--emerald)]/25 text-xs">
                    <span className="font-semibold">جملتك الشخصية: </span>
                    <EnText className="font-medium">{item.userSentenceEn}</EnText>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>
                    المصدر:{' '}
                    <Link href={item.sourceUrl} className="text-[var(--primary)] hover:underline">
                      {item.sourceTitle}
                    </Link>
                  </span>
                  <span>{new Date(item.createdAt).toLocaleDateString('ar-EG')}</span>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Quick Flashcards Modal */}
      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="مراجعة سريعة (Flashcards)"
      >
        {reviewCard ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>
                بطاقة {cardIdx + 1} من {filtered.length}
              </span>
              <Badge>{MASTERY_LABELS[reviewCard.mastery]}</Badge>
            </div>

            <div
              onClick={() => setFlipped((f) => !f)}
              className="p-6 rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)]/60 text-center space-y-3 cursor-pointer min-h-[180px] flex flex-col items-center justify-center"
            >
              <EnText className="text-2xl font-bold">{reviewCard.textEn}</EnText>
              {flipped ? (
                <div className="space-y-2 pt-2 border-t border-[var(--border)] w-full">
                  <p className="text-base font-bold text-[var(--primary)]">{reviewCard.textAr}</p>
                  <EnText className="text-xs text-[var(--text-muted)] block">
                    “{reviewCard.contextSentenceEn}”
                  </EnText>
                </div>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">اضغط هنا لإظهار المعنى والسياق</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  playTrack({
                    id: reviewCard.id,
                    title: reviewCard.textEn,
                    textEn: reviewCard.contextSentenceEn || reviewCard.textEn,
                    sourceType: 'library',
                  })
                }
              >
                <Volume2 className="w-4 h-4" />
                <span>اسمع</span>
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="emerald"
                  onClick={async () => {
                    await updateSavedItem(reviewCard.id, { mastery: 'mastered' });
                    emitStorageSync();
                    setFlipped(false);
                    setCardIdx((i) => (i + 1) % filtered.length);
                  }}
                >
                  أتقنتها ✓
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setFlipped(false);
                    setCardIdx((i) => (i + 1) % filtered.length);
                  }}
                >
                  البطاقة التالية
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
