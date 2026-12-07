import Link from "next/link";
import { TetrisForge } from "@/components/footer/TetrisForge";
import { container } from "@/components/ui/styles";
import { INSTAGRAM_HANDLE } from "@/lib/env";
import { SplitRow } from "./SplitRow";

type Item = [label: string, href: string, external?: boolean];

const COLUMNS: [string, Item[]][] = [
  [
    "Learn",
    [
      ["Home", "/"],
      ["All courses", "/courses"],
      ["My courses", "/dashboard"],
      ["Sign in", "/login"],
    ],
  ],
  [
    "Follow",
    [
      ["Instagram", `https://www.instagram.com/${INSTAGRAM_HANDLE}/`, true],
      ["Latest reels", "/#reels"],
    ],
  ],
  [
    "Credits",
    [
      ["Hero car: Nieve5677", "https://sketchfab.com/3d-models/ferrari-j50-e7535f57a6704745b0e37725953919d4", true],
      ["Licence: CC BY 4.0 (modified)", "https://creativecommons.org/licenses/by/4.0/", true],
    ],
  ],
];

const item = "label !text-paper/80 transition-colors hover:!text-paper";

/** T1 Energy footer: numbered mono link columns and a full-width wordmark, under the tetris builder. */
export function Footer() {
  return (
    <footer className="border-t border-line bg-[#0e0e0d]">
      <div className="pt-16 md:pt-24">
        <SplitRow label="Builder">
          <h2 className="type-statement">
            Anything can be built, <span className="text-muted">one piece at a time.</span>
          </h2>
        </SplitRow>
        <div className={container}>
          <TetrisForge />
        </div>
      </div>
      <div className={`${container} grid grid-cols-2 gap-x-4 gap-y-10 border-t border-line pt-12 md:grid-cols-12`}>
        {COLUMNS.map(([title, items], c) => (
          <nav key={title} aria-label={title} className="md:col-span-3">
            <ul className="flex flex-col gap-2">
              {items.map(([label, href, external], i) => (
                <li key={label} className="flex gap-4">
                  <span className="label w-6 shrink-0 tabular-nums" aria-hidden>
                    {c + 1}.{i + 1}
                  </span>
                  {external ? (
                    <a href={href} target="_blank" rel="noreferrer" className={item}>
                      {label} ↗
                    </a>
                  ) : (
                    <Link href={href} className={item}>
                      {label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <p className="label col-span-2 md:col-span-3">
          © {new Date().getFullYear()} Chrome3d. All rights reserved.
          <br />
          Not affiliated with Ferrari.
        </p>
      </div>
      <div className={`${container} overflow-hidden pb-6 pt-16`} aria-hidden>
        <p className="whitespace-nowrap text-[17.2vw] font-medium uppercase leading-[0.8] tracking-[-0.04em] text-paper min-[1440px]:text-[15.5rem]">
          Chrome3d
        </p>
      </div>
    </footer>
  );
}
