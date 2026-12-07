"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { container } from "@/components/ui/styles";
import { ProcessArt } from "./ProcessArt";

export const STEPS = [
  ["Design", "Model parts that want to be printed: orientation, overhangs and tolerances, decided before the slicer."],
  ["Slice", "Turn geometry into toolpaths you understand and control, layer by layer."],
  ["Print", "Run filament, resin and metal machines with repeatable results."],
  ["Finish", "Take a raw print to a surface that looks moulded."],
] as const;

const noop = () => () => {};

function Step({ index, total }: { index: number; total: number }) {
  const [name, text] = STEPS[index];
  return (
    <div className={`${container} grid h-full grid-cols-12 grid-rows-[auto_1fr_auto] gap-x-4 pb-8 pt-28 md:pt-32`}>
      <div className="col-span-6 flex gap-8 md:col-span-4 md:col-start-2">
        <div>
          <p className="type-title tabular-nums">{String(index + 1).padStart(2, "0")}</p>
          <ol className="mt-3 flex gap-2" aria-hidden>
            {Array.from({ length: total }, (_, i) => (
              <li
                key={i}
                className={`h-1.5 w-1.5 rounded-full border ${i === index ? "border-paper bg-paper" : "border-muted"}`}
              />
            ))}
          </ol>
        </div>
        <h2 className="type-title">
          — Our
          <br />
          process
        </h2>
      </div>
      <p className="label col-span-6 text-right md:col-span-3 md:col-start-9 md:text-left">
        Design · slice · print · finish
      </p>
      <div className="col-span-12 row-start-2 grid min-h-0 grid-cols-12 items-end">
        <p className="type-body col-span-12 max-w-[16rem] text-muted md:col-span-3 md:col-start-2">{text}</p>
        <div className="col-span-12 -my-8 h-[min(52svh,28rem)] md:col-span-6 md:col-start-6 md:row-start-1 md:self-center">
          <ProcessArt step={index} />
        </div>
      </div>
      <p className="type-display-xl col-span-12 row-start-3 text-right md:col-span-10 md:col-start-3" aria-hidden>
        {name}
      </p>
    </div>
  );
}

/**
 * Atlas "— Our process": a pinned panel whose step changes with scroll, one giant
 * word per step. Reduced motion gets the four steps as a plain list.
 */
export function Process() {
  const ref = useRef<HTMLElement>(null);
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const reduced = useReducedMotion() && hydrated;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [index, setIndex] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (p) =>
    setIndex(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length))),
  );

  const list = (
    <>
      <h2 className="sr-only">Our process</h2>
      <ol className="sr-only">
        {STEPS.map(([name, text]) => (
          <li key={name}>
            {name}: {text}
          </li>
        ))}
      </ol>
    </>
  );

  if (reduced) {
    return (
      <section aria-label="Our process" className="grid-lines border-b border-line">
        {STEPS.map((_, i) => (
          <div key={i} className="h-svh min-h-[40rem] border-b border-line last:border-0">
            <Step index={i} total={STEPS.length} />
          </div>
        ))}
      </section>
    );
  }

  return (
    <section ref={ref} aria-label="Our process" className="relative h-[400svh] border-b border-line">
      {list}
      <div className="grid-lines sticky top-0 h-svh overflow-hidden" aria-hidden>
        <div key={index} className="fade-up h-full">
          <Step index={index} total={STEPS.length} />
        </div>
      </div>
    </section>
  );
}
