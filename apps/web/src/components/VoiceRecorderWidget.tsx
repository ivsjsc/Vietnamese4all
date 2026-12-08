'use client';

import { useEffect, useRef, useState } from 'react';
import { Mic, Square, Play, RotateCcw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { MAX_RECORDING_MS } from '@v4a/constants';

interface VoiceRecorderWidgetProps {
  maxDurationMs?: number;
  onRecorded?: () => void;
}

export function VoiceRecorderWidget({
  maxDurationMs = 30_000,
  onRecorded,
}: VoiceRecorderWidgetProps) {
  const effectiveMaxMs = Math.min(maxDurationMs, MAX_RECORDING_MS);
  const [status, setStatus] = useState<'idle' | 'recording' | 'recorded' | 'denied'>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const startRecording = async () => {
    setErrorMsg(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setStatus('denied');
      setErrorMsg('Browser microphone API is unavailable in this environment.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setStatus('recorded');
        stream.getTracks().forEach((t) => t.stop());
        onRecorded?.();
      };

      startTimeRef.current = Date.now();
      setElapsedMs(0);
      setStatus('recording');
      recorder.start();

      timerRef.current = setInterval(() => {
        const diff = Date.now() - startTimeRef.current;
        setElapsedMs(diff);
        if (diff >= effectiveMaxMs) {
          stopRecording();
        }
      }, 150);
    } catch {
      setStatus('denied');
      setErrorMsg(
        'Microphone permission was denied. Allow mic access in your browser settings to record and compare your voice.'
      );
    }
  };

  const seconds = (elapsedMs / 1000).toFixed(1);
  const maxSeconds = Math.round(effectiveMaxMs / 1000);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {status !== 'recording' ? (
            <button
              type="button"
              onClick={startRecording}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0d5e58]"
            >
              <Mic className="h-4 w-4" />
              {status === 'recorded' ? 'Record Again' : 'Start Recording'}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex animate-pulse items-center gap-2 rounded-xl bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white shadow-sm"
            >
              <Square className="h-4 w-4 fill-current" />
              Stop ({seconds}s / {maxSeconds}s)
            </button>
          )}

          {status === 'recorded' && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
              <CheckCircle2 className="h-4 w-4" />
              Saved locally for playback
            </span>
          )}
        </div>

        <span className="text-xs text-slate-500">
          Private browser recording · Max {maxSeconds}s
        </span>
      </div>

      {status === 'denied' && errorMsg && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-[#B91C1C]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Microphone access needed</p>
            <p className="mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {status === 'recorded' && audioUrl && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 p-3">
          <Play className="h-4 w-4 text-[#0F766E]" />
          <audio controls src={audioUrl} className="h-9 flex-1" />
          <button
            type="button"
            onClick={() => {
              setAudioUrl(null);
              setStatus('idle');
              setElapsedMs(0);
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200/70"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
