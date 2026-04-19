"use client";

import { Lightbulb, MapPin } from "lucide-react";
import type { AnalysisResponse } from "@/lib/api";

export function RecommendationsPanel({
  recommendations,
  onJumpToT,
  onHoverRegion,
}: {
  recommendations: AnalysisResponse["recommendations"];
  onJumpToT: (t: number) => void;
  onHoverRegion: (r: string | null) => void;
}) {
  return (
    <div className="card p-5">
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wider text-ink-200">
          <Lightbulb className="h-4 w-4 text-accent-glow" />
          Recommendations
        </h3>
        <span className="text-[10px] font-mono text-ink-500">prioritized</span>
      </div>
      {recommendations.length === 0 ? (
        <p className="text-xs text-ink-400">Nothing jumps out — the clip is solid.</p>
      ) : (
        <ul className="space-y-3">
          {recommendations.map((r, i) => (
            <li
              key={i}
              className="group rounded-lg border border-ink-700 bg-ink-900/50 p-3 transition hover:border-accent/40 hover:bg-accent/[0.04]"
              onMouseEnter={() => onHoverRegion(r.region?.split(/[/\s]/)[0] ?? null)}
              onMouseLeave={() => onHoverRegion(null)}
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-md bg-accent/15 font-mono text-[11px] text-accent-glow ring-1 ring-accent/30">
                  {r.priority}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-medium text-white">{r.title}</h4>
                    {r.t != null && (
                      <button
                        onClick={() => onJumpToT(r.t!)}
                        className="flex-none font-mono text-[10px] text-accent-glow hover:text-white"
                      >
                        @ {fmt(r.t)}
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-300">{r.body}</p>
                  {r.region && (
                    <div className="mt-2 inline-flex items-center gap-1 text-[10px] text-ink-400">
                      <MapPin className="h-2.5 w-2.5" />
                      <span className="font-mono">{r.region}</span>
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function fmt(s: number): string {
  const m = Math.floor(s / 60);
  const r = (s % 60).toFixed(1);
  return `${m}:${r.padStart(4, "0")}`;
}
