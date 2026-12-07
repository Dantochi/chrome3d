"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { btnGhost, btnPrimary, container } from "@/components/ui/styles";
import dynamic from "next/dynamic";
import { CarPoster, TIMING } from "./CarPoster";

// WebGL scene: client only, loaded after the page paints.
const CarModel = dynamic(() => import("./CarModel"), { ssr: false });

const noop = () => () => {};

const STAGES = ["Blueprint", "Injection", "Finished"];

function Copy() {
  return (
    <div className={`${container} relative z-10 pt-24 sm:pt-28`}>
      <p className="label fade-up">Additive manufacturing academy</p>
      <h1
        className="fade-up mt-5 max-w-5xl font-display text-[clamp(2.5rem,min(8.2vw,12.5svh),7.25rem)] font-medium leading-[0.92] tracking-tighter"
        style={{ animationDelay: "0.08s" }}
      >
        <span className="text-chrome">Learn to build</span>
        <br />
        <span className="text-chrome">layer by layer.</span>
      </h1>
      <div className="fade-up mt-7 flex max-w-xl flex-col gap-6" style={{ animationDelay: "0.18s" }}>
        <p className="text-base leading-relaxed text-steel sm:text-lg">
          Chrome3d teaches the craft of 3D printing, from your first layer to production metal parts. Video courses
          made by people who print for a living.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/courses" className={btnPrimary}>
            Browse courses
          </Link>
          <Link href="/#reels" className={btnGhost}>
            Watch our reels
          </Link>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  // The server can't know the motion setting, so the first client render matches it and switches after hydration.
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const reduced = useReducedMotion() && hydrated;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [stage, setStage] = useState(0);
  const [fill, setFill] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const [a, b] = TIMING.fill;
    setStage(p < a ? 0 : p < TIMING.finish[0] ? 1 : 2);
    setFill(Math.round(Math.min(1, Math.max(0, (p - a) / (b - a))) * 100));
  });

  if (reduced) {
    return (
      <section className="bg-grid relative overflow-hidden border-b border-line pb-10">
        <Copy />
        <div className="mx-auto mt-10 aspect-[16/10] w-[min(900px,92vw)]" role="img" aria-label="A finished sports car">
          <CarPoster />
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="relative h-[240svh] border-b border-line">
      <div className="bg-grid sticky top-0 flex h-svh flex-col overflow-hidden">
        <div className="hero-glow pointer-events-none absolute inset-0" />
        {/* The 3D car covers the whole hero; its camera frames it beside or under the copy. */}
        <div
          className="absolute inset-0"
          role="img"
          aria-label="A sports car drawn as blueprint lines, filled with molten material like an injection mould, then finished in paint and chrome"
        >
          <CarModel progress={scrollYProgress} />
        </div>
        <Copy />
        <div className="flex-1" />
        <div className={`${container} relative z-10 flex items-center justify-between gap-6 pb-6 pt-2`}>
          <ol className="flex gap-5 sm:gap-8">
            {STAGES.map((name, i) => (
              <li
                key={name}
                className={`label flex items-center gap-2 transition-colors duration-500 ${i === stage ? "!text-chrome" : ""}`}
              >
                <span className={`h-1 w-1 rounded-full transition-colors duration-500 ${i === stage ? "bg-blueprint" : "bg-line"}`} />
                <span className="hidden sm:inline">0{i + 1}</span> {name}
              </li>
            ))}
          </ol>
          <p className="label hidden tabular-nums sm:block" aria-hidden>
            Fill {String(fill).padStart(3, "0")}%
          </p>
        </div>
      </div>
    </section>
  );
}
