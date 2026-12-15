import type { AccentCode } from '@/content/schema/types';

export type RepeatMode = 'off' | 'one' | 'all';
export type PlaybackRate = 0.75 | 0.9 | 1 | 1.15;

export interface AudioTrack {
  id: string;
  title: string;
  subtitle?: string;
  textEn: string;
  audioUrlUs?: string;
  audioUrlUk?: string;
  sourceType: 'word' | 'sentence' | 'dialogue' | 'library' | 'reader';
}

export interface AudioCapabilityInfo {
  hasSpeechSynthesis: boolean;
  hasMediaSession: boolean;
  hasMediaRecorder: boolean;
  usVoiceAvailable: boolean;
  ukVoiceAvailable: boolean;
}

export function getAudioCapabilityInfo(): AudioCapabilityInfo {
  if (typeof window === 'undefined') {
    return {
      hasSpeechSynthesis: false,
      hasMediaSession: false,
      hasMediaRecorder: false,
      usVoiceAvailable: false,
      ukVoiceAvailable: false,
    };
  }
  const hasSpeechSynthesis = 'speechSynthesis' in window;
  const voices = hasSpeechSynthesis ? window.speechSynthesis.getVoices() : [];
  return {
    hasSpeechSynthesis,
    hasMediaSession: 'mediaSession' in navigator,
    hasMediaRecorder:
      typeof MediaRecorder !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia),
    usVoiceAvailable: voices.some((v) => v.lang.toLowerCase().startsWith('en-us')),
    ukVoiceAvailable: voices.some((v) => v.lang.toLowerCase().startsWith('en-gb')),
  };
}

export function pickVoiceForAccent(accent: AccentCode): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const target = accent.toLowerCase();
  const exact = voices.find((v) => v.lang.toLowerCase() === target);
  if (exact) return exact;

  const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(target));
  if (prefix) return prefix;

  const anyEnglish = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
  return anyEnglish ?? null;
}

export function stopAllAudio(activeAudio?: HTMLAudioElement | null): void {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function playTrackWithEngine(params: {
  track: AudioTrack;
  accent: AccentCode;
  rate: PlaybackRate;
  onEnd: (meta: { elapsedMs: number }) => void;
  onError: (msg: string) => void;
  audioRef: { current: HTMLAudioElement | null };
}): void {
  const { track, accent, rate, onEnd, onError, audioRef } = params;
  stopAllAudio(audioRef.current);

  const startedAt = Date.now();
  const fileUrl = accent === 'en-GB' ? track.audioUrlUk : track.audioUrlUs;
  if (fileUrl) {
    const audio = new Audio(fileUrl);
    audio.playbackRate = rate;
    audioRef.current = audio;
    audio.onended = () => onEnd({ elapsedMs: Date.now() - startedAt });
    audio.onerror = () => {
      speakWithTts({ text: track.textEn, accent, rate, onEnd, onError });
    };
    void audio.play().catch(() => {
      speakWithTts({ text: track.textEn, accent, rate, onEnd, onError });
    });
    return;
  }

  speakWithTts({ text: track.textEn, accent, rate, onEnd, onError });
}

function speakWithTts(params: {
  text: string;
  accent: AccentCode;
  rate: PlaybackRate;
  onEnd: (meta: { elapsedMs: number }) => void;
  onError: (msg: string) => void;
}): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    params.onError('المتصفح الحالي لا يدعم تشغيل النطق الصوتي.');
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const startedAt = Date.now();
    const utter = new SpeechSynthesisUtterance(params.text);
    utter.lang = params.accent;
    utter.rate = params.rate;
    const voice = pickVoiceForAccent(params.accent);
    if (voice) utter.voice = voice;
    utter.onend = () => {
      params.onEnd({ elapsedMs: Date.now() - startedAt });
    };
    utter.onerror = (ev) => {
      if (ev.error === 'interrupted' || ev.error === 'canceled') return;
      params.onError('تعذّر تشغيل الصوت في هذا المتصفح.');
    };
    window.speechSynthesis.speak(utter);
  } catch {
    params.onError('حدث خطأ أثناء تشغيل النطق الصوتي.');
  }
}
