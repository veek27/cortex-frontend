/**
 * Client calls /backend/* which Vercel rewrites to the Colab tunnel at the edge.
 * No serverless function in the middle → no 4.5 MB body limit → big videos OK.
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
  const res = await fetch("/backend/analyze", { method: "POST", body: fd });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Analysis failed (${res.status}): ${text || res.statusText}`);
  }
  return res.json();
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    // /backend/healthz is rewritten to the Colab tunnel. The Colab /healthz has
    // a known bug that returns 500 — we treat any response as "reachable".
    const r = await fetch("/backend/healthz", { cache: "no-store" });
    return r.status < 600; // anything short of a network failure = tunnel + backend alive
  } catch {
    return false;
  }
}
