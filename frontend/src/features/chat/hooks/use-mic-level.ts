"use client";

import { useEffect, useRef } from "react";

/**
 * Opens a raw AnalyserNode while `listening` is true, purely for waveform
 * visuals. This runs alongside SpeechRecognition (which handles the actual
 * transcript) rather than replacing it - SpeechRecognition doesn't expose
 * raw audio, so getting real amplitude data needs its own getUserMedia
 * call. Mic permission is per-origin, so this generally doesn't trigger a
 * second permission prompt once SpeechRecognition has already been granted
 * access.
 */
export function useMicLevel(listening: boolean) {
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  useEffect(() => {
    let cancelled = false;

    function teardown() {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioContextRef.current?.close().catch(() => {});
      streamRef.current = null;
      audioContextRef.current = null;
      analyserRef.current = null;
    }

    async function setup() {
      if (!navigator.mediaDevices?.getUserMedia) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const audioContext = new AudioCtx();
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.75;
        source.connect(analyser);

        streamRef.current = stream;
        audioContextRef.current = audioContext;
        analyserRef.current = analyser;
      } catch {
        // Permission denied or mic unavailable - waveform just stays flat;
        // SpeechRecognition (its own permission prompt) still works fine.
      }
    }

    if (listening) {
      setup();
    } else {
      teardown();
    }

    return () => {
      cancelled = true;
      teardown();
    };
  }, [listening]);

  return analyserRef;
}
