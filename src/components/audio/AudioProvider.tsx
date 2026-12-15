'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { AccentCode } from '@/content/schema/types';
import {
  playTrackWithEngine,
  stopAllAudio,
  type AudioTrack,
  type PlaybackRate,
  type RepeatMode,
} from '@/engines/audio-engine';
import { setProfileAccent } from '@/storage/repositories';

interface AudioContextValue {
  queue: AudioTrack[];
  currentIndex: number;
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  isMinimized: boolean;
  accent: AccentCode;
  rate: PlaybackRate;
  repeat: RepeatMode;
  errorMsg: string | null;
  playTrack: (track: AudioTrack, overrideAccent?: AccentCode) => void;
  playQueue: (tracks: AudioTrack[], startIndex?: number) => void;
  togglePlayPause: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  setAccent: (accent: AccentCode) => void;
  cycleRate: () => void;
  cycleRepeat: () => void;
  setMinimized: (val: boolean) => void;
  closePlayer: () => void;
}

const AudioContext = createContext<AudioContextValue | null>(null);

const RATES: PlaybackRate[] = [0.75, 0.9, 1, 1.15];
const ACCENT_STORAGE_KEY = 'speaklife_accent';

export function AudioProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<AudioTrack[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [accent, setAccentState] = useState<AccentCode>('en-US');
  const [rate, setRate] = useState<PlaybackRate>(1);
  const [repeat, setRepeat] = useState<RepeatMode>('off');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playTokenRef = useRef(0);
  const stateRef = useRef({ queue, currentIndex, accent, rate, repeat, isPlaying });
  stateRef.current = { queue, currentIndex, accent, rate, repeat, isPlaying };

  useEffect(() => {
    try {
      const savedAccent = localStorage.getItem(ACCENT_STORAGE_KEY);
      if (savedAccent === 'en-US' || savedAccent === 'en-GB') {
        setAccentState(savedAccent);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const hasTrack = queue.length > 0 && Boolean(queue[currentIndex]);
    const offset = !hasTrack ? '0px' : isMinimized ? '58px' : errorMsg ? '144px' : '120px';
    document.documentElement.style.setProperty('--mini-player-offset', offset);
  }, [queue, currentIndex, isMinimized, errorMsg]);

  const startTrackAt = useCallback(
    (list: AudioTrack[], idx: number, acc: AccentCode, spd: PlaybackRate) => {
      const track = list[idx];
      if (!track) return;
      playTokenRef.current += 1;
      const myToken = playTokenRef.current;

      stateRef.current.queue = list;
      stateRef.current.currentIndex = idx;
      stateRef.current.accent = acc;
      stateRef.current.rate = spd;

      setErrorMsg(null);
      setIsPlaying(true);

      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
        try {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: track.title,
            artist: track.subtitle ?? 'SpeakLife Audio',
            album: 'SpeakLife English Practice',
          });
          navigator.mediaSession.playbackState = 'playing';
        } catch {
          // ignore MediaMetadata errors
        }
      }

      playTrackWithEngine({
        track,
        accent: acc,
        rate: spd,
        audioRef,
        onError: (msg) => {
          if (playTokenRef.current !== myToken) return;
          setErrorMsg(msg);
          setIsPlaying(false);
        },
        onEnd: ({ elapsedMs }) => {
          if (playTokenRef.current !== myToken) return;

          // If browser TTS returned immediately without playing voices (< 150ms),
          // stay on the current track instead of cascading straight to the final track.
          if (elapsedMs < 150) {
            setIsPlaying(false);
            setErrorMsg('صوت المتصفح التلقائي غير متاح حاليًا — يمكنك تصفح المقاطع يدويًا.');
            return;
          }

          const {
            queue: q,
            currentIndex: ci,
            accent: curAcc,
            rate: curRate,
            repeat: rep,
          } = stateRef.current;

          if (rep === 'one') {
            startTrackAt(q, ci, curAcc, curRate);
            return;
          }
          if (ci + 1 < q.length) {
            setCurrentIndex(ci + 1);
            startTrackAt(q, ci + 1, curAcc, curRate);
            return;
          }
          if (rep === 'all' && q.length > 0) {
            setCurrentIndex(0);
            startTrackAt(q, 0, curAcc, curRate);
            return;
          }
          setIsPlaying(false);
          if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
            navigator.mediaSession.playbackState = 'paused';
          }
        },
      });
    },
    []
  );

  const playTrack = useCallback(
    (track: AudioTrack, overrideAccent?: AccentCode) => {
      const effectiveAccent = overrideAccent ?? stateRef.current.accent;
      if (overrideAccent && overrideAccent !== stateRef.current.accent) {
        setAccentState(overrideAccent);
        try {
          localStorage.setItem(ACCENT_STORAGE_KEY, overrideAccent);
        } catch {
          // ignore
        }
        void setProfileAccent(overrideAccent);
      }
      const nextQueue = [track];
      setQueue(nextQueue);
      setCurrentIndex(0);
      startTrackAt(nextQueue, 0, effectiveAccent, stateRef.current.rate);
    },
    [startTrackAt]
  );

  const playQueue = useCallback(
    (tracks: AudioTrack[], startIndex = 0) => {
      if (!tracks.length) return;
      const safeIdx = Math.max(0, Math.min(startIndex, tracks.length - 1));
      setQueue(tracks);
      setCurrentIndex(safeIdx);
      setIsMinimized(false);
      startTrackAt(tracks, safeIdx, stateRef.current.accent, stateRef.current.rate);
    },
    [startTrackAt]
  );

  const togglePlayPause = useCallback(() => {
    const { queue: q, currentIndex: ci, accent: acc, rate: r, isPlaying: playing } = stateRef.current;
    if (!q[ci]) return;
    if (playing) {
      stopAllAudio(audioRef.current);
      setIsPlaying(false);
      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
        navigator.mediaSession.playbackState = 'paused';
      }
    } else {
      startTrackAt(q, ci, acc, r);
    }
  }, [startTrackAt]);

  const nextTrack = useCallback(() => {
    const { queue: q, currentIndex: ci, accent: acc, rate: r } = stateRef.current;
    if (!q.length) return;
    const nextIdx = ci + 1 < q.length ? ci + 1 : 0;
    setCurrentIndex(nextIdx);
    startTrackAt(q, nextIdx, acc, r);
  }, [startTrackAt]);

  const prevTrack = useCallback(() => {
    const { queue: q, currentIndex: ci, accent: acc, rate: r } = stateRef.current;
    if (!q.length) return;
    const prevIdx = ci - 1 >= 0 ? ci - 1 : q.length - 1;
    setCurrentIndex(prevIdx);
    startTrackAt(q, prevIdx, acc, r);
  }, [startTrackAt]);

  const setAccent = useCallback(
    (nextAccent: AccentCode) => {
      setAccentState(nextAccent);
      try {
        localStorage.setItem(ACCENT_STORAGE_KEY, nextAccent);
      } catch {
        // ignore
      }
      void setProfileAccent(nextAccent);
      const { queue: q, currentIndex: ci, isPlaying: playing, rate: r } = stateRef.current;
      if (playing && q[ci]) {
        startTrackAt(q, ci, nextAccent, r);
      }
    },
    [startTrackAt]
  );

  const cycleRate = useCallback(() => {
    const idx = RATES.indexOf(stateRef.current.rate);
    const nextRate = RATES[(idx + 1) % RATES.length];
    setRate(nextRate);
    const { queue: q, currentIndex: ci, isPlaying: playing, accent: acc } = stateRef.current;
    if (playing && q[ci]) {
      startTrackAt(q, ci, acc, nextRate);
    }
  }, [startTrackAt]);

  const cycleRepeat = useCallback(() => {
    setRepeat((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  const closePlayer = useCallback(() => {
    stopAllAudio(audioRef.current);
    setQueue([]);
    setCurrentIndex(0);
    setIsPlaying(false);
    setErrorMsg(null);
  }, []);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler('play', () => togglePlayPause());
      navigator.mediaSession.setActionHandler('pause', () => togglePlayPause());
      navigator.mediaSession.setActionHandler('nexttrack', () => nextTrack());
      navigator.mediaSession.setActionHandler('previoustrack', () => prevTrack());
    } catch {
      // ignore unsupported handlers
    }
  }, [togglePlayPause, nextTrack, prevTrack]);

  useEffect(() => {
    return () => stopAllAudio(audioRef.current);
  }, []);

  return (
    <AudioContext.Provider
      value={{
        queue,
        currentIndex,
        currentTrack: queue[currentIndex] ?? null,
        isPlaying,
        isMinimized,
        accent,
        rate,
        repeat,
        errorMsg,
        playTrack,
        playQueue,
        togglePlayPause,
        nextTrack,
        prevTrack,
        setAccent,
        cycleRate,
        cycleRepeat,
        setMinimized: setIsMinimized,
        closePlayer,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error('useAudio must be used inside AudioProvider');
  return ctx;
}
