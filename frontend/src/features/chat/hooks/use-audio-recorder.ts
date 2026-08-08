"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface RecordingResult {
  url: string;
  durationMs: number;
}

/**
 * Records microphone audio to a playable Blob (for "play my pronunciation
 * back" / comparison) and exposes a live AnalyserNode ref for waveform
 * visuals. The analyser is a ref, not state - the canvas that draws from
 * it reads it directly in its own requestAnimationFrame loop, so this hook
 * never re-renders on a per-frame basis.
 */
export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    setIsSupported(!!navigator.mediaDevices?.getUserMedia && typeof window.MediaRecorder !== "undefined");
  }, []);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const startTimeRef = useRef<number>(0);

  const teardownMedia = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioContextRef.current?.close().catch(() => {});
    streamRef.current = null;
    audioContextRef.current = null;
    analyserRef.current = null;
    recorderRef.current = null;
  }, []);

  const start = useCallback(async () => {
    if (!isSupported || isRecording) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioCtx();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.75;
      source.connect(analyser);
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      const preferredType = ["audio/webm", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t));
      const recorder = preferredType ? new MediaRecorder(stream, { mimeType: preferredType }) : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.start();
      recorderRef.current = recorder;
      startTimeRef.current = Date.now();
      setIsRecording(true);
    } catch {
      teardownMedia();
      setIsRecording(false);
    }
  }, [isSupported, isRecording, teardownMedia]);

  const stop = useCallback((): Promise<RecordingResult | null> => {
    return new Promise((resolve) => {
      const recorder = recorderRef.current;
      if (!recorder) {
        setIsRecording(false);
        resolve(null);
        return;
      }

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const durationMs = Date.now() - startTimeRef.current;

        teardownMedia();
        setIsRecording(false);
        resolve({ url, durationMs });
      };

      recorder.stop();
    });
  }, [teardownMedia]);

  const cancel = useCallback(() => {
    recorderRef.current?.stop();
    teardownMedia();
    setIsRecording(false);
  }, [teardownMedia]);

  return { isSupported, isRecording, start, stop, cancel, analyserRef };
}
