"use client";

/**
 * Sparkline-style engagement timeline with a playhead.
 * Click to scrub; the parent syncs the video.
 */
import { useMemo, useRef } from "react";

export function EngagementBar({
  values,
  currentFrame,
  nTimesteps,
  trSeconds,
  onScrubFrame,
}: {
  values: number[];
  currentFrame: number;
  nTimesteps: number;
  trSeconds: number;
  onScrubFrame: (f: number) => void;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const path = useMemo(() => buildPath(values), [values]);

  const handlePointer = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const f = Math.round(x * (nTimesteps - 1));
    onScrubFrame(Math.max(0, Math.min(nTimesteps - 1, f)));
  };

  const playheadPct = nTimesteps > 1 ? (currentFrame / (nTimesteps - 1)) * 100 : 0;

  return (
    <div className="w-full select-none">
      <div className="mb-1 flex items-center justify-between text-[11px] text-ink-400">
        <span className="font-mono">0:00</span>
        <span className="uppercase tracking-wider">Engagement</span>
        <span className="font-mono">{fmtTime((nTimesteps - 1) * trSeconds)}</span>
      </div>
      <svg
        ref={ref}
        viewBox="0 0 100 22"
        preserveAspectRatio="none"
        className="h-14 w-full cursor-pointer rounded-lg bg-ink-900/60 ring-1 ring-ink-700"
        onPointerDown={handlePointer}
        onPointerMove={(e) => { if (e.buttons === 1) handlePointer(e); }}
      >
        <defs>
          <linearGradient id="eng" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"  stopColor="#a78bff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#7c5cff" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <path d={`${path} L 100 22 L 0 22 Z`} fill="url(#eng)" />
        <path d={path} fill="none" stroke="#a78bff" strokeWidth="0.4" />
        <line
          x1={playheadPct} x2={playheadPct}
          y1={0} y2={22}
          stroke="#ffffff" strokeWidth="0.4"
        />
        <circle cx={playheadPct} cy={2.5} r={0.9} fill="#ffffff" />
      </svg>
    </div>
  );
}

function buildPath(values: number[]): string {
  if (values.length === 0) return "M 0 22";
  let d = "";
  values.forEach((v, i) => {
    const x = (i / Math.max(values.length - 1, 1)) * 100;
    const y = 22 - Math.max(0, Math.min(1, v)) * 22;
    d += (i === 0 ? "M " : " L ") + x.toFixed(2) + " " + y.toFixed(2);
  });
  return d;
}

function fmtTime(s: number): string {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r.toString().padStart(2, "0")}`;
}
