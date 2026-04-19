"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Brain, Eye, MessageSquare, Sparkles, Target } from "lucide-react";
import { AmbientBrain } from "@/components/AmbientBrain";

export default function Landing() {
  return (
    <main className="relative isolate overflow-hidden">
      {/* Background: grid + radial glow + floating brain */}
      <div className="pointer-events-none absolute inset-0 grid-bg [mask-image:radial-gradient(ellipse_at_top,black_40%,transparent_75%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[60vh] bg-radial-glow" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.35]">
        <AmbientBrain />
      </div>

      {/* Nav */}
      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-accent/20 ring-1 ring-accent/40">
            <Brain className="h-4 w-4 text-accent-glow" />
          </div>
          <span className="font-display text-lg font-semibold tracking-tight text-white">Cortex</span>
          <span className="chip ml-2 !text-[10px]">private beta</span>
        </div>
        <div className="hidden items-center gap-6 text-sm text-ink-300 md:flex">
          <a href="#how" className="transition hover:text-white">How it works</a>
          <a href="#science" className="transition hover:text-white">The science</a>
          <a href="https://github.com/facebookresearch/tribev2" target="_blank" rel="noreferrer"
             className="transition hover:text-white">TRIBE v2 ↗</a>
        </div>
        <Link href="/analyze" className="btn-primary !py-2 !text-[13px]">
          Analyze a video <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-5xl px-6 pb-28 pt-20 text-center md:pt-32">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="chip mx-auto mb-6 !border-accent/30 !bg-accent/10"
        >
          <Sparkles className="h-3 w-3 text-accent-glow" />
          <span className="text-accent-glow">Powered by Meta FAIR's TRIBE v2</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.05 }}
          className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl"
        >
          <span className="text-white">See what your video</span>
          <br />
          <span className="gradient-text">does to the brain.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mx-auto mt-7 max-w-2xl text-balance text-lg text-ink-300 md:text-xl"
        >
          Drop a clip. Cortex predicts the neural response of a human viewer — region by region,
          second by second — then tells you exactly how to make it hit harder.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35 }}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link href="/analyze" className="btn-primary">
            Try with a video <ArrowRight className="h-4 w-4" />
          </Link>
          <a href="#how" className="btn-ghost">See how it works</a>
        </motion.div>

        <p className="mt-6 text-xs text-ink-400">
          Not magic. Real neuroscience. Model trained on fMRI data.
        </p>
      </section>

      {/* How it works */}
      <section id="how" className="relative z-10 mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-10 text-center">
          <h2 className="font-display text-3xl font-bold text-white md:text-4xl">From pixels to predictions</h2>
          <p className="mx-auto mt-3 max-w-2xl text-ink-300">
            Three steps, one honest output: what's happening inside the viewer's head.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: <Eye className="h-5 w-5" />,
              step: "01",
              title: "Upload a video",
              body: "Any clip up to ~30 seconds. Cortex extracts vision, audio, and transcribed speech in parallel.",
            },
            {
              icon: <Brain className="h-5 w-5" />,
              step: "02",
              title: "TRIBE v2 simulates the brain",
              body: "A multimodal transformer predicts fMRI activity on 20,000 points of the cortex — the same response a real human viewer would have.",
            },
            {
              icon: <Target className="h-5 w-5" />,
              step: "03",
              title: "You get a playbook",
              body: "Region-level insights, an engagement timeline, and specific recommendations to improve your cut.",
            },
          ].map((s) => (
            <div key={s.step} className="card p-6">
              <div className="flex items-center justify-between">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-accent/15 text-accent-glow ring-1 ring-accent/30">
                  {s.icon}
                </div>
                <span className="font-mono text-xs text-ink-400">{s.step}</span>
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-white">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-300">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What you see */}
      <section id="science" className="relative z-10 mx-auto max-w-6xl px-6 pb-28">
        <div className="card overflow-hidden p-0">
          <div className="grid gap-0 md:grid-cols-2">
            <div className="p-8 md:p-10">
              <span className="chip !bg-accent/10 !text-accent-glow">Inside the report</span>
              <h2 className="mt-4 font-display text-3xl font-bold text-white">Not a score. A map.</h2>
              <p className="mt-3 text-ink-300">
                Cortex doesn't tell you "your video is a 7/10". It shows you <em className="text-white not-italic">why</em>:
              </p>
              <ul className="mt-6 space-y-3 text-sm text-ink-200">
                {[
                  ["Visual cortex", "Did your pacing, cuts and color actually give the eye something to process?"],
                  ["FFA / face area", "Are human faces landing — and when?"],
                  ["Broca / Wernicke", "Is your message being decoded, or drowned in the mix?"],
                  ["Default Mode Network", "Is the viewer being pulled into a story — or just watching pixels?"],
                  ["Engagement timeline", "Exactly which seconds lose them."],
                ].map(([k, v]) => (
                  <li key={k} className="flex gap-3">
                    <MessageSquare className="mt-0.5 h-4 w-4 flex-none text-accent-glow" />
                    <div>
                      <span className="font-medium text-white">{k}</span>
                      <span className="text-ink-300"> — {v}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative min-h-[360px] border-t border-ink-700 bg-gradient-to-br from-ink-800 to-ink-900 md:border-l md:border-t-0">
              <div className="absolute inset-0 opacity-80">
                <AmbientBrain dense />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6">
                <div className="card !bg-ink-900/80 p-4 text-xs">
                  <div className="flex items-center justify-between text-ink-300">
                    <span className="font-mono">t = 00:04</span>
                    <span className="chip !py-0.5 !text-[10px] !text-accent-hot">FFA peak</span>
                  </div>
                  <p className="mt-2 text-ink-200">
                    Face-area activity is strong here but the language region is silent —
                    <span className="text-white"> anchor your key line to this shot.</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-ink-800/60 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 text-xs text-ink-400 md:flex-row">
          <span>
            Built on{" "}
            <a className="underline decoration-ink-600 underline-offset-2 hover:text-white"
               href="https://github.com/facebookresearch/tribev2" target="_blank" rel="noreferrer">
              facebookresearch/tribev2
            </a>{" "}
            (CC-BY-NC 4.0). Non-commercial use only.
          </span>
          <span>Cortex · a weekend build</span>
        </div>
      </footer>
    </main>
  );
}
