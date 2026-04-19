/**
 * Client calls our own Next.js API routes, which proxy to the Colab backend.
 * This avoids CORS issues on the Cloudflare quick-tunnel and lets us deploy
 * cleanly on Vercel without exposing the tunnel URL to the browser.
 */
export const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

export type AnalysisResponse = {
  tr_seconds: number;
  duration_seconds: number;
  n_timesteps: number;
  n_vertices: number;
  summary: Record<string, number>;
  engagement_timeline: number[];
  axis_timelines: Record<string, number[]>;
  insights: Array<{
    t_start: number;
    t_end: number;
    region: string;
    kind: "peak" | "drop" | "silence" | "sustained";
    text: string;
  }>;
  recommendations: Array<{
    priority: number;
    t: number | null;
    region: string | null;
    title: string;
    body: string;
  }>;
  vertex_activations_q8: number[];
  vertex_activations_range: [number, number];
  compute_seconds: number;
};

export async function analyzeVideo(file: File): Promise<AnalysisResponse> {
  const fd = new FormData();
  fd.append("video", file);
  const res = await fetch("/api/analyze", { method: "POST", body: fd });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Analysis failed (${res.status}): ${text || res.statusText}`);
  }
  return res.json();
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const r = await fetch("/api/healthz", { cache: "no-store" });
    if (!r.ok) return false;
    const data = await r.json();
    return data.ok === true;
  } catch {
    return false;
  }
}
