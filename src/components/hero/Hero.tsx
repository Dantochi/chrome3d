"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { ArrowRight } from "lucide-react";
import { container, textLink } from "@/components/ui/styles";
import dynamic from "next/dynamic";
import { CarPoster, TIMING } from "./CarPoster";

// WebGL scene: client only, loaded after the page paints.
const CarModel = dynamic(() => import("./CarModel"), { ssr: false });

const noop = () => () => {};

const STAGES = ["Blueprint", "Injection", "Finished"];

/**
 * Atlas-style split headline: the two lines sit on different grid columns and the
 * statement sits under line two on the right. The nav carries the one primary button.
 */
function Copy() {
  return (
    <div className={`${container} relative z-10 pt-28 md:pt-32`}>
      <div className="relative">
        <h1 className="type-display-xl fade-up grid grid-cols-12 text-paper">
          <span className="col-span-12 md:col-span-11 md:col-start-1">Learn to build</span>
          <span className="col-span-12 md:col-span-10 md:col-start-3 md:whitespace-nowrap">layer by layer.</span>
        </h1>
        {/* Under line two, on the right, as Atlas sets its intro. */}
        <div
          className="fade-up mt-8 grid grid-cols-12 md:mt-10"
          style={{ animationDelay: "0.15s" }}
        >
          <div className="col-span-12 flex max-w-sm flex-col items-start gap-4 md:col-span-3 md:col-start-10">
            <p className="label label-square">Additive manufacturing academy</p>
            <p className="type-body text-muted">
              Video courses on 3D printing, from your first layer to production metal parts, made by people who print
              for a living.
            </p>
            <Link href="/#reels" className={textLink}>
              Watch our reels <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
            </Link>
          </div>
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
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const [stage, setStage] = useState(0);
  const [fill, setFill] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const [a, b] = TIMING.fill;
    setStage(p < a ? 0 : p < TIMING.finish[0] ? 1 : 2);
    setFill(Math.round(Math.min(1, Math.max(0, (p - a) / (b - a))) * 100));
  });

  if (reduced) {
    return (
      <section className="grid-lines relative overflow-hidden border-b border-line pb-10">
        <Copy />
        <div className="mx-auto mt-10 aspect-[16/10] w-[min(900px,92vw)]" role="img" aria-label="A finished sports car">
          <CarPoster />
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="relative h-[240svh] border-b border-line">
      <div className="grid-lines sticky top-0 flex h-svh flex-col overflow-hidden">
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
          {/* Atlas step counter: "02" with a dot per stage. */}
          <div className="flex items-center gap-4">
            <p className="type-title tabular-nums" aria-hidden>
              0{stage + 1}
            </p>
            <ol className="flex gap-4 sm:gap-6">
              {STAGES.map((name, i) => (
                <li
                  key={name}
                  aria-current={i === stage ? "step" : undefined}
                  className={`label flex items-center gap-2 transition-colors duration-500 ${i === stage ? "!text-paper" : ""}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full border transition-colors duration-500 ${i === stage ? "border-signal bg-signal" : "border-muted"}`}
                  />
                  {name}
                </li>
              ))}
            </ol>
          </div>
          <p className="label hidden tabular-nums sm:block" aria-hidden>
            Fill {String(fill).padStart(3, "0")}%
          </p>
        </div>
      </div>
    </section>
  );
}
