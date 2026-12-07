import { getReels } from "@/lib/data/reels";
import { INSTAGRAM_HANDLE } from "@/lib/env";
import { ArrowUpRight, Play } from "lucide-react";
import { SplitRow } from "@/components/site/SplitRow";
import { imageCard, section, textLink } from "@/components/ui/styles";

const TINTS = ["#1d1b1a", "#201e1c", "#1b1c1c", "#1f1c1b", "#1c1c1e", "#1e1d1b"];

export async function ReelsRail() {
  const { reels, live } = await getReels();
  return (
    <section id="reels" aria-labelledby="reels-title" className={`scroll-mt-24 border-b border-line ${section}`}>
      <SplitRow label={`From the workshop · @${INSTAGRAM_HANDLE}`}>
        <h2 id="reels-title" className="type-statement max-w-2xl">
          Latest reels. Short cuts from the print floor, posted to Instagram.
        </h2>
        <a href={`https://www.instagram.com/${INSTAGRAM_HANDLE}/`} target="_blank" rel="noreferrer" className={`${textLink} mt-6`}>
          Follow on Instagram <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
        </a>
      </SplitRow>
      <ul
        className="rail mt-16 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none]"
        data-lenis-prevent
      >
        {reels.map((reel, i) => (
          <li key={reel.id} className="w-56 shrink-0 snap-start sm:w-64">
            <a
              href={reel.permalink}
              target="_blank"
              rel="noreferrer"
              className={`${imageCard} aspect-[9/16]`}
            >
              {reel.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={reel.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              ) : (
                <div className="grid-lines grid-tight h-full w-full" style={{ backgroundColor: TINTS[i % TINTS.length] }} />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
              <span className="absolute left-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-paper/40 bg-ink/40 backdrop-blur">
                <Play className="h-3.5 w-3.5 translate-x-px fill-paper" strokeWidth={1.5} aria-hidden />
              </span>
              {reel.sample && <span className="label absolute right-4 top-6">Sample</span>}
              <p className="absolute inset-x-4 bottom-4 text-sm font-normal leading-snug">{reel.caption || "Watch on Instagram"}</p>
            </a>
          </li>
        ))}
      </ul>
      {!live && (
        <p className="rail label mt-4">Sample cards shown until the Instagram account is connected.</p>
      )}
    </section>
  );
}
