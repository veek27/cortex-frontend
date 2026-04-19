"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Brain, Clock, Cpu } from "lucide-react";
import { getResult } from "@/lib/store";
import type { AnalysisResponse } from "@/lib/api";
import { EngagementBar } from "@/components/EngagementBar";
import { SummaryProfile } from "@/components/SummaryProfile";
import { InsightsPanel } from "@/components/InsightsPanel";
import { RecommendationsPanel } from "@/components/RecommendationsPanel";

// Brain3D is client-only (Three.js) — avoid SSR
const Brain3D = dynamic(() => import("@/components/Brain3D").then((m) => m.Brain3D), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center text-ink-400">
      <div className="flex flex-col items-center gap-2 text-xs">
        <Brain className="h-6 w-6 animate-pulse text-accent-glow" />
        Loading cortex…
      </div>
    </div>
  ),
});

export default function ResultPage() {
  const router = useRouter();
  const [payload, setPayload] = useState<{ data: AnalysisResponse; videoUrl: string } | null>(null);
  const [videoTime, setVideoTime] = useState(0);
  const [highlightedRoi, setHighlightedRoi] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Load from the in-memory store; if empty, bounce to /analyze
  useEffect(() => {
    const p = getResult();
    if (!p) {
      router.replace("/analyze");
      return;
    }
    setPayload(p);
  }, [router]);

  // Keep video time in sync (polling; enough for scrub feel and lighter than rAF)
  useEffect(() => {
    const id = setInterval(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setVideoTime(videoRef.current.currentTime);
      }
    }, 50);
    return () => clearInterval(id);
  }, []);

  // Decode uint8 activations once
  const activations = useMemo(() => {
    if (!payload) return null;
    return Uint8Array.from(payload.data.vertex_activations_q8);
  }, [payload]);

  if (!payload || !activations) {
    return <div className="grid min-h-screen place-items-center text-ink-400">Loading…</div>;
  }

  const { data, videoUrl } = payload;
  const trSeconds = data.tr_seconds;
  const nTimesteps = data.n_timesteps;
  const currentFrame = Math.max(0, Math.min(nTimesteps - 1, videoTime / trSeconds));
  const currentFrameI = Math.round(currentFrame);

  const jumpToT = (t: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = Math.max(0, t);
    setVideoTime(t);
  };

  const scrubFrame = (f: number) => {
    const t = f * trSeconds;
    jumpToT(t);
  };

  return (
    <main className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 grid-bg [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[50vh] bg-radial-glow" />

      <nav className="relative z-10 mx-auto flex max-w-[1400px] items-center justify-between px-6 py-5">
        <Link href="/analyze" className="flex items-center gap-2 text-sm text-ink-300 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> New analysis
        </Link>
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-accent/20 ring-1 ring-accent/40">
            <Brain className="h-4 w-4 text-accent-glow" />
          </div>
          <span className="font-display text-lg font-semibold tracking-tight text-white">Cortex</span>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-ink-400">
          <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {data.duration_seconds.toFixed(1)}s</span>
          <span className="flex items-center gap-1"><Cpu className="h-3 w-3" /> {data.compute_seconds.toFixed(1)}s compute</span>
        </div>
      </nav>

      <section className="relative z-10 mx-auto grid max-w-[1400px] gap-4 px-6 pb-16 lg:grid-cols-[1.4fr_1fr]">
        {/* Left column — brain + video */}
        <div className="flex flex-col gap-4">
          {/* 3D brain */}
          <div className="card relative h-[480px] overflow-hidden p-0">
            <div className="absolute left-4 top-4 z-10 flex items-center gap-2">
              <span className="chip !bg-accent/10 !text-accent-glow">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent-glow" />
                t = {videoTime.toFixed(1)}s · frame {currentFrameI + 1}/{nTimesteps}
              </span>
              {highlightedRoi && (
                <span className="chip">
                  <span className="font-mono">{highlightedRoi}</span>
                </span>
              )}
            </div>
            <div className="absolute bottom-4 right-4 z-10 text-[10px] text-ink-500">
              drag to rotate · hover pins for region names
            </div>
            <Brain3D
              activationsQ8={activations}
              nTimesteps={nTimesteps}
              nVertices={data.n_vertices}
              frame={currentFrame}
              highlightedRoi={highlightedRoi}
              onPickRoi={setHighlightedRoi}
            />
          </div>

          {/* Video + engagement timeline */}
          <div className="card p-4">
            <video
              ref={videoRef}
              src={videoUrl}
              className="w-full rounded-lg bg-black"
              controls
              onTimeUpdate={(e) => setVideoTime((e.target as HTMLVideoElement).currentTime)}
            />
            <div className="mt-4">
              <EngagementBar
                values={data.engagement_timeline}
                currentFrame={currentFrameI}
                nTimesteps={nTimesteps}
                trSeconds={trSeconds}
                onScrubFrame={scrubFrame}
              />
            </div>
          </div>
        </div>

        {/* Right column — panels */}
        <div className="flex flex-col gap-4">
          <SummaryProfile summary={data.summary} />
          <InsightsPanel
            insights={data.insights}
            currentT={videoTime}
            onJumpToT={jumpToT}
            onHoverRegion={setHighlightedRoi}
          />
          <RecommendationsPanel
            recommendations={data.recommendations}
            onJumpToT={jumpToT}
            onHoverRegion={setHighlightedRoi}
          />
        </div>
      </section>
    </main>
  );
}
