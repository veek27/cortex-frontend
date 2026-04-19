/**
 * Proxy the multipart video upload to the Cloudflare-tunneled Colab backend.
 * The browser talks to /api/analyze (same origin → no CORS headache);
 * we forward the FormData to the backend on the server side.
 */
import { NextRequest } from "next/server";

export const runtime = "nodejs";
// Allow up to 60s so TRIBE has time to process a short clip (Vercel Hobby max).
export const maxDuration = 60;

const BACKEND = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

export async function POST(req: NextRequest) {
  if (!BACKEND) {
    return Response.json(
      { error: "NEXT_PUBLIC_API_URL is not configured." },
      { status: 500 },
    );
  }

  try {
    const formData = await req.formData();
    const backendRes = await fetch(`${BACKEND}/analyze`, {
      method: "POST",
      body: formData,
    });

    const body = await backendRes.arrayBuffer();
    return new Response(body, {
      status: backendRes.status,
      headers: {
        "content-type": backendRes.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 502 },
    );
  }
}
