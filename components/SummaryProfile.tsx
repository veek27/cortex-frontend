"use client";

/**
 * "Personality" of the video — one bar per cognitive axis, 0 to 100.
 */
const AXIS_LABELS: Record<string, { label: string; blurb: string }> = {
  visual:    { label: "Visual",    blurb: "Low-level vision" },
  motion:    { label: "Motion",    blurb: "Action / camera" },
  faces:     { label: "Faces",     blurb: "Face area (FFA)" },
  places:    { label: "Places",    blurb: "Scenes (PPA)" },
  bodies:    { label: "Bodies",    blurb: "Body area (EBA)" },
  audio:     { label: "Audio",     blurb: "Sound (A1)" },
  voice:     { label: "Voice",     blurb: "Speech prosody (STS)" },
  language:  { label: "Language",  blurb: "Broca / Wernicke" },
  narrative: { label: "Narrative", blurb: "Default Mode Network" },
};

export function SummaryProfile({ summary }: { summary: Record<string, number> }) {
  const entries = Object.entries(AXIS_LABELS)
    .map(([key, meta]) => ({ key, meta, value: summary[key] ?? 0 }))
    .sort((a, b) => b.value - a.value);

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-ink-200">Brain profile</h3>
        <span className="text-[10px] font-mono text-ink-500">avg over clip</span>
      </div>
      <div className="space-y-2.5">
        {entries.map(({ key, meta, value }) => (
          <div key={key}>
            <div className="mb-0.5 flex items-center justify-between text-xs">
              <span className="text-ink-200">{meta.label}</span>
              <span className="font-mono text-ink-400">{value.toFixed(0)}</span>
            </div>
            <div className="relative h-1.5 overflow-hidden rounded-full bg-ink-800">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent to-accent-glow"
                style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
              />
            </div>
            <div className="mt-0.5 text-[10px] text-ink-500">{meta.blurb}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
