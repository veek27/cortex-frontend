/**
 * Upload the video directly from the browser to the Colab Cloudflare tunnel.
 * Bypasses Vercel entirely — Vercel has a 4.5 MB body limit on all paths
 * (functions and rewrites alike), which wouldn't fit a typical ad video.
 * Requires CORS to be configured on the FastAPI server in Colab.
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
  if (!API_URL) {
    throw new Error(
      "NEXT_PUBLIC_API_URL is not set. Start the Colab notebook and set the tunnel URL in Vercel env vars.",
    );
  }
  const fd = new FormData();
  fd.append("video", file);
  const res = await fetch(`${API_URL}/analyze`, { method: "POST", body: fd });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Analysis failed (${res.status}): ${text || res.statusText}`);
  }
  return res.json();
}

export async function checkBackendHealth(): Promise<boolean> {
  if (!API_URL) return false;
  try {
    const r = await fetch(`${API_URL}/healthz`, { cache: "no-store" });
    return r.ok;
  } catch {
    return false;
  }
}
