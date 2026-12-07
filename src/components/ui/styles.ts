/**
 * Shared class recipes so every page writes buttons, cards, fields and panels the same way.
 * Radii: 2px controls, 4px cards and panels, 16px photographic cards only. See docs/DESIGN.md.
 */

/** Page width: 1440 max, 20px phone / 40px desktop gutters. */
export const container = "mx-auto w-full max-w-[90rem] px-5 md:px-10";
/** Vertical rhythm for a full section. */
export const section = "py-16 md:py-24 lg:py-40";

const btn =
  "inline-flex items-center justify-center gap-2 rounded-control font-mono text-xs uppercase tracking-[0.02em] transition-colors disabled:pointer-events-none disabled:opacity-50";

/** The one filled button per view (Atlas "Order now"). */
export const btnPrimary = `${btn} h-11 bg-paper px-5 text-ink hover:bg-cream`;
/** Secondary action: hairline outline. */
export const btnSecondary = `${btn} h-11 border border-line px-5 text-paper hover:border-paper`;
/** Atlas boxed tag: nav items, small actions. */
export const btnTag = `${btn} h-7 border border-paper/35 px-2.5 text-[11px] text-paper hover:border-paper hover:bg-paper hover:text-ink`;
export const btnTagDanger = `${btnTag} !border-danger/50 !text-danger hover:!bg-danger hover:!text-ink`;
/** Text link with arrow: "Explore all courses →". */
export const textLink = "inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-paper";

export const check = "h-4 w-4 accent-[var(--signal)]";

export const field =
  "h-11 w-full rounded-control border border-line bg-raised px-3 text-sm text-paper placeholder:text-muted transition-colors focus:border-paper focus:outline-none";
export const textarea = field.replace("h-11", "min-h-28 py-2.5");
export const fieldLabel = "label mb-2 block";

/** Panels and course cards (Webflow University). */
export const panel = "rounded-card border border-line bg-panel";
export const card = "group flex flex-col overflow-hidden rounded-card bg-raised transition-colors hover:bg-[#2a2a2a]";
/** Photographic cards (T1): reels. */
export const imageCard = "group relative block overflow-hidden rounded-image bg-panel";
/** Footer strip of a course card: "Beginner | 46m | →". */
export const metaStrip = "flex items-stretch border-t border-ink/60 text-xs text-muted";
