"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square, Play, Volume2, RotateCcw } from "lucide-react";
import { useAudioRecorder } from "@/features/chat/hooks/use-audio-recorder";
import { useSpeechSynthesis } from "@/features/chat/hooks/use-speech-synthesis";
import { VoiceWaveform } from "./voice-waveform";
import { cn } from "@/lib/utils";

interface PronunciationPracticeProps {
  phrase: string;
  // Shadowing mode is "listen, then repeat" - hearing the target sentence
  // is the point, so it plays automatically there instead of waiting for a
  // tap. Pronunciation mode leaves it manual since he's often re-reading
  // the word before deciding to hear it.
  autoPlay?: boolean;
}

// Recordings stay in memory only (an Object URL over a Blob) - nothing is
// uploaded or persisted. That's a deliberate scope cut; wiring Cloudinary
// to save these against a mistake/vocab entry is a reasonable next step.
export function PronunciationPractice({ phrase, autoPlay = false }: PronunciationPracticeProps) {
  const { isSupported, isRecording, start, stop, analyserRef } = useAudioRecorder();
  const { speak } = useSpeechSynthesis();
  const [recording, setRecording] = useState<{ url: string; durationMs: number } | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoPlayedFor = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (recording) URL.revokeObjectURL(recording.url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (autoPlay && autoPlayedFor.current !== phrase) {
      autoPlayedFor.current = phrase;
      speak(phrase);
    }
  }, [autoPlay, phrase, speak]);

  if (!isSupported) return null;

  const handleToggleRecord = async () => {
    if (isRecording) {
      const result = await stop();
      if (result) {
        if (recording) URL.revokeObjectURL(recording.url);
        setRecording(result);
      }
    } else {
      if (recording) URL.revokeObjectURL(recording.url);
      setRecording(null);
      await start();
    }
  };

  return (
    <div className="mt-2 rounded-xl border border-white/10 bg-[var(--color-bg)]/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium">{phrase}</p>
        <button
          onClick={() => speak(phrase)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-2)] text-[var(--color-accent)]"
          aria-label="Hear the reference pronunciation"
        >
          <Volume2 className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-2">
        <VoiceWaveform analyserRef={analyserRef} active={isRecording} />
      </div>

      <div className="mt-2 flex items-center gap-2">
        <button
          onClick={handleToggleRecord}
          className={cn(
            "flex h-9 flex-1 items-center justify-center gap-2 rounded-full font-mono text-[11px] uppercase tracking-wide transition-colors",
            isRecording
              ? "bg-[var(--color-signal-down)] text-white"
              : "bg-[var(--color-surface-2)] text-[var(--color-text)]"
          )}
        >
          {isRecording ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
          {isRecording ? "Stop" : "Record my voice"}
        </button>

        {recording && !isRecording && (
          <>
            <button
              onClick={() => audioRef.current?.play()}
              className="flex h-9 items-center gap-1.5 rounded-full bg-[var(--color-accent)]/15 px-3 font-mono text-[11px] uppercase tracking-wide text-[var(--color-accent)]"
            >
              <Play className="h-3.5 w-3.5" />
              Play mine
            </button>
            <button
              onClick={handleToggleRecord}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-2)] text-[var(--color-text-muted)]"
              aria-label="Record again"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </div>

      {recording && <audio ref={audioRef} src={recording.url} />}
    </div>
  );
}
