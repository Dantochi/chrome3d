"use client";

import { useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { btnSecondary, check } from "@/components/ui/styles";

/**
 * Webflow University filter column. A plain GET form, so it works without JavaScript
 * (Apply button); with JavaScript it applies on every change.
 */
export function CourseFilters({
  groups,
  selected,
  view,
  q,
}: {
  groups: [name: string, param: string, options: string[]][];
  selected: Record<string, string[]>;
  view: string;
  q: string;
}) {
  const form = useRef<HTMLFormElement>(null);
  const count = Object.values(selected).flat().length;
  // Phones and tablets fold the filter column behind a button; it opens itself when a filter is on.
  const [open, setOpen] = useState(count > 0);
  return (
    <>
      <button
        type="button"
        className={`${btnSecondary} w-full xl:hidden`}
        aria-expanded={open}
        aria-controls="course-filters"
        onClick={() => setOpen(!open)}
      >
        <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} aria-hidden />
        {open ? "Hide filters" : "Filter"}
        {count > 0 && ` (${count})`}
      </button>
      <form
        id="course-filters"
        ref={form}
        action="/courses"
        onChange={() => form.current?.requestSubmit()}
        className={`${open ? "mt-6 grid grid-cols-2 gap-8 sm:grid-cols-3" : "hidden"} xl:mt-0 xl:flex xl:flex-col xl:gap-8`}
      >
        <div className="col-span-full flex items-baseline justify-between">
          <h2 className="type-title">Filter</h2>
          <a href={`/courses?view=${view}`} className="label hover:!text-paper">
            Reset
          </a>
        </div>
        {view !== "grid" && <input type="hidden" name="view" value={view} />}
        {q && <input type="hidden" name="q" value={q} />}
        {groups.map(([name, param, options]) => (
          <fieldset key={param} className="flex flex-col gap-2.5">
            <legend className="label mb-3">{name}</legend>
            {options.map((option) => (
              <label
                key={option}
                className="flex cursor-pointer items-center gap-3 text-sm text-muted hover:text-paper"
              >
                <input
                  type="checkbox"
                  name={param}
                  value={option}
                  defaultChecked={selected[param]?.includes(option)}
                  className={check}
                />
                {option}
              </label>
            ))}
          </fieldset>
        ))}
        <noscript>
          <button className="label underline">Apply</button>
        </noscript>
      </form>
    </>
  );
}
