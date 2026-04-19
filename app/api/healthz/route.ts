/**
 * Proxy the backend health check.
 * We consider the backend "up" if the request reaches it, even if the backend's
 * /healthz itself returns 500 (the current Colab server has a known bug there
 * that doesn't affect /analyze).
 */
const BACKEND = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

export const runtime = "nodejs";
export const maxDuration = 10;

export async function GET() {
  if (!BACKEND) {
    return Response.json({ ok: false, reason: "no_backend_url" }, { status: 503 });
  }
  try {
    const r = await fetch(`${BACKEND}/healthz`, { cache: "no-store" });
    // Any response (200 or 500) means the tunnel + backend are reachable.
    return Response.json({ ok: true, backend_status: r.status });
  } catch (err) {
    return Response.json(
      { ok: false, reason: err instanceof Error ? err.message : "fetch_failed" },
      { status: 503 },
    );
  }
}
