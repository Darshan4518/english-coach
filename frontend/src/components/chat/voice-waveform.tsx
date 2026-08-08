"use client";

import { useEffect, useRef } from "react";

interface VoiceWaveformProps {
  analyserRef: React.RefObject<AnalyserNode | null>;
  active: boolean;
  barColor?: string;
}

const BAR_COUNT = 24;

/**
 * Draws directly to a canvas via requestAnimationFrame instead of putting
 * amplitude data in React state - real audio visuals update ~60x/sec, and
 * routing that through React state would re-render the whole chat input
 * on every frame (janky on the mid-range Android devices this app targets).
 */
export function VoiceWaveform({ analyserRef, active, barColor = "var(--color-signal-down)" }: VoiceWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const resolvedColor = resolveColor(barColor);

    if (!active) {
      drawFlatLine(ctx, width, height, resolvedColor);
      return;
    }

    const data = new Uint8Array(32);
    const barWidth = width / BAR_COUNT;

    function draw() {
      ctx!.clearRect(0, 0, width, height);
      const analyser = analyserRef.current;
      if (analyser) analyser.getByteFrequencyData(data);

      for (let i = 0; i < BAR_COUNT; i++) {
        // Spread the sample across all frequency bins so the motion isn't
        // clustered on one side (speech energy concentrates in low bins).
        const sampleIndex = Math.floor((i / BAR_COUNT) * data.length);
        const value = analyser ? data[sampleIndex] : 0;
        const amplitude = Math.max(3, (value / 255) * height);
        const x = i * barWidth;
        const y = (height - amplitude) / 2;
        ctx!.fillStyle = resolvedColor;
        drawRoundedBar(ctx!, x + barWidth * 0.2, y, barWidth * 0.6, amplitude, Math.min(barWidth * 0.3, 3));
      }

      rafRef.current = requestAnimationFrame(draw);
    }

    draw();
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active, analyserRef, barColor]);

  return <canvas ref={canvasRef} className="h-10 w-full" />;
}

function drawRoundedBar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

function drawFlatLine(ctx: CanvasRenderingContext2D, width: number, height: number, color: string) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.3;
  drawRoundedBar(ctx, 0, height / 2 - 1, width, 2, 1);
  ctx.globalAlpha = 1;
}

/** Canvas fillStyle needs a resolved color, not raw CSS var() syntax. */
function resolveColor(cssColor: string): string {
  if (!cssColor.startsWith("var(")) return cssColor;
  const varName = cssColor.slice(4, -1).trim();
  const resolved = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return resolved || "#2FA8FF";
}
