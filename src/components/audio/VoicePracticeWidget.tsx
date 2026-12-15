'use client';

import { Info, Mic, Play, Square, Trash2, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAudio } from './AudioProvider';
import { Button } from '../ui/Button';
import { EnText } from '../ui/EnText';

export function VoicePracticeWidget({
  targetText,
  label = 'تدرّب بصوتك وقارن بالصوت الأصلي',
}: {
  targetText: string;
  label?: string;
}) {
  const { playTrack } = useAudio();
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showDisclosure, setShowDisclosure] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [recordedUrl]);

  async function startRecording() {
    setErrorMsg(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setErrorMsg('المتصفح الحالي لا يدعم تسجيل الصوت محليًا.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (recordedUrl) URL.revokeObjectURL(recordedUrl);
        setRecordedUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setErrorMsg('مفيش إذن للمايكروفون حاليًا. اسمح للمايك من المتصفح وجرب تاني.');
    }
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  }

  function clearRecording() {
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedUrl(null);
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">{label}</p>
        <button
          type="button"
          onClick={() => setShowDisclosure((v) => !v)}
          className="inline-flex items-center gap-1 text-xs text-[var(--primary)] hover:underline cursor-pointer"
        >
          <Info className="w-3.5 h-3.5" />
          <span>إزاي بيشتغل التقييم؟</span>
        </button>
      </div>

      <div className="p-2.5 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
        <EnText className="text-sm font-medium">{targetText}</EnText>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            playTrack({
              id: `vp_${targetText.slice(0, 20)}`,
              title: targetText,
              subtitle: 'النطق المرجعي',
              textEn: targetText,
              sourceType: 'sentence',
            })
          }
        >
          <Volume2 className="w-4 h-4" />
          <span>اسمع الأصلي</span>
        </Button>

        {!isRecording ? (
          <Button variant="primary" size="sm" onClick={() => void startRecording()}>
            <Mic className="w-4 h-4" />
            <span>سجّل صوتك</span>
          </Button>
        ) : (
          <Button variant="rose" size="sm" onClick={stopRecording}>
            <Square className="w-4 h-4" />
            <span>إيقاف التسجيل</span>
          </Button>
        )}

        {recordedUrl && (
          <>
            <Button
              variant="emerald"
              size="sm"
              onClick={() => {
                const a = new Audio(recordedUrl);
                void a.play();
              }}
            >
              <Play className="w-4 h-4" />
              <span>اسمع تسجيلك</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={clearRecording} aria-label="مسح التسجيل">
              <Trash2 className="w-4 h-4" />
            </Button>
          </>
        )}
      </div>

      {errorMsg && <p className="text-xs text-[var(--rose)]">{errorMsg}</p>}

      {showDisclosure && (
        <div className="text-xs text-[var(--text-muted)] bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3 space-y-1 leading-relaxed">
          <p className="font-semibold text-[var(--text)]">شفافية تقنية الصوت:</p>
          <p>• <strong>تسجيل ومقارنة ذاتية (متاح الآن):</strong> صوتك بيتسجل محليًا في متصفحك فقط للمقارنة بأذنك مع النطق الأصلي.</p>
          <p>• <strong>التعرّف على الكلام (Speech-to-Text):</strong> بيعتمد على المتصفح والشبكة لو اتضاف لاحقًا.</p>
          <p>• <strong>تقييم دقة النطق واللكنة (Pronunciation Scoring):</strong> محتاج محرك صوتيات متخصص — المنصة مش بتطلعلك درجة وهمية من غير محرك حقيقي.</p>
        </div>
      )}
    </div>
  );
}
