"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Brain, CheckCircle2, Loader2, UploadCloud, XCircle } from "lucide-react";
import { analyzeVideo, checkBackendHealth, API_URL } from "@/lib/api";
import { setResult } from "@/lib/store";

type Phase = "idle" | "uploading" | "analyzing" | "done" | "error";

export default function AnalyzePage() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<"unknown" | "up" | "down">("unknown");

  useEffect(() => {
    checkBackendHealth().then((ok) => setHealth(ok ? "up" : "down"));
  }, []);

  const onFile = useCallback((f: File | null) => {
    setFile(f);
    setError(null);
  }, []);

  const onSubmit = async () => {
    if (!file) return;
    setError(null);
    setPhase("uploading");
    try {
      setPhase("analyzing");
      const res = await analyzeVideo(file);
      setResult(res, file);
      setPhase("done");
      router.push("/result");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setPhase("error");
    }
  };

  return (
    <main className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 grid-bg [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[50vh] bg-radial-glow" />

      <nav className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2 text-sm text-ink-300 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-accent/20 ring-1 ring-accent/40">
            <Brain className="h-4 w-4 text-accent-glow" />
          </div>
          <span className="font-display text-lg font-semibold tracking-tight text-white">Cortex</span>
        </div>
      </nav>

      <section className="relative z-10 mx-auto max-w-3xl px-6 py-12">
        <h1 className="font-display text-4xl font-bold text-white md:text-5xl">Analyze a video</h1>
        <p className="mt-3 text-ink-300">
          Upload a short clip (ideally under 30 seconds). We'll run TRIBE v2 on a GPU, map
          activations to named regions, and hand you a playbook.
        </p>

        {/* backend status */}
        <div className="mt-6 flex items-center gap-2 text-xs">
          {health === "up" && (
            <span className="chip !border-emerald-500/30 !bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="h-3 w-3" /> Backend online
            </span>
          )}
          {health === "down" && (
            <span className="chip !border-amber-500/30 !bg-amber-500/10 text-amber-400">
              <XCircle className="h-3 w-3" /> Backend offline — start the Colab notebook
            </span>
          )}
          {health === "unknown" && (
            <span className="chip">
              <Loader2 className="h-3 w-3 animate-spin" /> Checking backend…
            </span>
          )}
          {API_URL && (
            <span className="font-mono text-[10px] text-ink-500">{API_URL}</span>
          )}
        </div>

        {/* Dropzone */}
        <div className="mt-8">
          <Dropzone file={file} onFile={onFile} disabled={phase === "analyzing"} />
        </div>

        {/* Action */}
        <div className="mt-6 flex items-center gap-3">
          <button
            onClick={onSubmit}
            disabled={!file || phase === "analyzing"}
            className="btn-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            {phase === "analyzing" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Running TRIBE v2…
              </>
            ) : (
              <>Analyze</>
            )}
          </button>
          {file && phase !== "analyzing" && (
            <button className="btn-ghost" onClick={() => onFile(null)}>Clear</button>
          )}
        </div>

        {phase === "analyzing" && (
          <div className="mt-6 text-sm text-ink-300">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent-glow" />
              Extracting multimodal features…
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent-glow" />
              Predicting fMRI response on ~20,000 cortical vertices…
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent-glow" />
              Building your report…
            </div>
            <p className="mt-3 text-xs text-ink-500">
              First analysis after a cold start takes ~30–60s. Subsequent ones are faster.
            </p>
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
            <div className="font-medium">Something went wrong</div>
            <div className="mt-1 font-mono text-xs opacity-80">{error}</div>
          </div>
        )}
      </section>
    </main>
  );
}

function Dropzone({
  file,
  onFile,
  disabled,
}: {
  file: File | null;
  onFile: (f: File | null) => void;
  disabled: boolean;
}) {
  const [hover, setHover] = useState(false);
  return (
    <label
      htmlFor="file"
      onDragOver={(e) => { e.preventDefault(); setHover(true); }}
      onDragLeave={() => setHover(false)}
      onDrop={(e) => {
        e.preventDefault();
        setHover(false);
        if (disabled) return;
        const f = e.dataTransfer.files?.[0];
        if (f) onFile(f);
      }}
      className={
        "card flex min-h-[220px] cursor-pointer flex-col items-center justify-center gap-3 p-8 text-center transition " +
        (hover ? "border-accent/60 bg-accent/5" : "hover:border-ink-600") +
        (disabled ? " pointer-events-none opacity-50" : "")
      }
    >
      <input
        id="file"
        type="file"
        accept="video/mp4,video/quicktime,video/webm,video/x-matroska"
        className="hidden"
        onChange={(e) => onFile(e.target.files?.[0] ?? null)}
      />
      {file ? (
        <div className="text-sm">
          <div className="font-medium text-white">{file.name}</div>
          <div className="mt-1 text-xs text-ink-400">
            {(file.size / 1024 / 1024).toFixed(1)} MB · {file.type || "video"}
          </div>
          <div className="mt-3 text-xs text-accent-glow">Click Analyze to continue</div>
        </div>
      ) : (
        <>
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-accent/15 text-accent-glow ring-1 ring-accent/30">
            <UploadCloud className="h-5 w-5" />
          </div>
          <div className="font-display text-lg text-white">Drop a video here</div>
          <div className="text-xs text-ink-400">mp4 · mov · webm · mkv — up to ~100 MB</div>
        </>
      )}
    </label>
  );
}
