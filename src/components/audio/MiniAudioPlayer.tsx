'use client';

import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Repeat,
  Repeat1,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { useAudio } from './AudioProvider';
import { EnText } from '../ui/EnText';

export function MiniAudioPlayer() {
  const {
    queue,
    currentIndex,
    currentTrack,
    isPlaying,
    isMinimized,
    accent,
    rate,
    repeat,
    errorMsg,
    togglePlayPause,
    nextTrack,
    prevTrack,
    setAccent,
    cycleRate,
    cycleRepeat,
    setMinimized,
    closePlayer,
  } = useAudio();

  if (!currentTrack) return null;

  if (isMinimized) {
    return (
      <div
        className="fixed bottom-[70px] lg:bottom-4 left-3 right-3 lg:right-auto lg:w-[340px] z-40 bg-[var(--surface)]/95 backdrop-blur border border-[var(--border)] rounded-2xl shadow-lg px-3 py-2 flex items-center justify-between gap-2"
        aria-label="المشغل الصوتي المصغر"
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={togglePlayPause}
            aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
            className="w-8 h-8 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <div className="min-w-0">
            <EnText className="text-xs font-semibold block truncate">
              {currentTrack.title}
            </EnText>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setMinimized(false)}
            aria-label="توسيع المشغل"
            className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={closePlayer}
            aria-label="إغلاق المشغل"
            className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed bottom-[70px] lg:bottom-4 left-3 right-3 lg:right-auto lg:w-[420px] z-40 bg-[var(--surface)]/95 backdrop-blur border border-[var(--border)] rounded-2xl shadow-xl p-3 space-y-2"
      aria-label="المشغل الصوتي"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[var(--primary)]/12 text-[var(--primary)] flex items-center justify-center shrink-0">
            <Volume2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <EnText className="text-sm font-bold truncate">{currentTrack.title}</EnText>
              {queue.length > 1 && (
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--text-muted)] shrink-0">
                  {currentIndex + 1}/{queue.length}
                </span>
              )}
            </div>
            {currentTrack.subtitle && (
              <p className="text-xs text-[var(--text-muted)] truncate">{currentTrack.subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setMinimized(true)}
            aria-label="تصغير المشغل"
            className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={closePlayer}
            aria-label="إغلاق المشغل"
            className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-muted)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {errorMsg && <p className="text-xs text-[var(--rose)]">{errorMsg}</p>}

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevTrack}
            disabled={queue.length <= 1}
            aria-label="السابق"
            className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] disabled:opacity-35 cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={togglePlayPause}
            aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
            className="w-9 h-9 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center cursor-pointer hover:bg-[var(--primary-hover)]"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={nextTrack}
            disabled={queue.length <= 1}
            aria-label="التالي"
            className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] disabled:opacity-35 cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={cycleRepeat}
            title="وضع التكرار"
            className={`px-2 py-1 rounded-lg text-xs border cursor-pointer flex items-center gap-1 ${
              repeat === 'off'
                ? 'border-[var(--border)] text-[var(--text-muted)]'
                : 'border-[var(--primary)]/40 bg-[var(--primary)]/10 text-[var(--primary)]'
            }`}
          >
            {repeat === 'one' ? <Repeat1 className="w-3.5 h-3.5" /> : <Repeat className="w-3.5 h-3.5" />}
            <span>{repeat === 'off' ? 'عادي' : repeat === 'one' ? 'مرة' : 'الكل'}</span>
          </button>

          <button
            type="button"
            onClick={cycleRate}
            title="سرعة الصوت"
            className="px-2 py-1 rounded-lg text-xs font-mono-en border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            {rate}x
          </button>

          <button
            type="button"
            onClick={() => setAccent(accent === 'en-US' ? 'en-GB' : 'en-US')}
            title="تبديل اللهجة"
            className="px-2 py-1 rounded-lg text-xs font-en font-semibold border border-[var(--border)] hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            {accent === 'en-US' ? 'US' : 'UK'}
          </button>
        </div>
      </div>
    </div>
  );
}
