"use client";

import { Activity, AlertTriangle, Flame, Sparkles } from "lucide-react";
import type { AnalysisResponse } from "@/lib/api";

const KIND_STYLE: Record<string, { icon: React.ReactNode; color: string }> = {
  peak:      { icon: <Flame className="h-3.5 w-3.5" />,        color: "text-accent-hot" },
  drop:      { icon: <AlertTriangle className="h-3.5 w-3.5" />, color: "text-amber-400" },
  sustained: { icon: <Sparkles className="h-3.5 w-3.5" />,      color: "text-accent-glow" },
  silence:   { icon: <Activity className="h-3.5 w-3.5" />,      color: "text-ink-400" },
};

export function InsightsPanel({
  insights,
  currentT,
  onJumpToT,
  onHoverRegion,
}: {
  insights: AnalysisResponse["insights"];
  currentT: number;
  onJumpToT: (t: number) => void;
  onHoverRegion: (r: string | null) => void;
}) {
  return (
    <div className="card p-5">
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-ink-200">Insights</h3>
        <span className="text-[10px] font-mono text-ink-500">{insights.length}</span>
      </div>
      {insights.length === 0 ? (
        <p className="text-xs text-ink-400">No specific events detected in this clip.</p>
      ) : (
        <ul className="space-y-2">
          {insights.map((ins, i) => {
            const active = currentT >= ins.t_start && currentT <= ins.t_end + 0.5;
            const style = KIND_STYLE[ins.kind] ?? KIND_STYLE.peak;
            return (
              <li key={i}>
                <button
                  onClick={() => onJumpToT(ins.t_start)}
                  onMouseEnter={() => onHoverRegion(ins.region.split(/[/\s]/)[0])}
                  onMouseLeave={() => onHoverRegion(null)}
                  className={
                    "group w-full rounded-lg border px-3 py-2 text-left transition " +
                    (active
                      ? "border-accent/50 bg-accent/10"
                      : "border-ink-700 bg-ink-900/50 hover:border-ink-600 hover:bg-ink-800/60")
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className={`flex items-center gap-1.5 text-[11px] ${style.color}`}>
                      {style.icon}
                      <span className="uppercase tracking-wider">{ins.kind}</span>
                      <span className="text-ink-400">· {ins.region}</span>
                    </div>
                    <span className="font-mono text-[10px] text-ink-400">
                      {fmt(ins.t_start)}{ins.t_end > ins.t_start ? `–${fmt(ins.t_end)}` : ""}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-200">{ins.text}</p>
                </button>
              </li>
            );
          })}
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
