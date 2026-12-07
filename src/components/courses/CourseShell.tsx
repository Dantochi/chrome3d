import Link from "next/link";
import { ArrowUpRight, Film, GraduationCap, LibraryBig, PlayCircle } from "lucide-react";
import { container } from "@/components/ui/styles";
import { INSTAGRAM_HANDLE } from "@/lib/env";

type Active = "courses" | "dashboard" | null;

const item =
  "flex items-center gap-2.5 rounded-control px-2 py-1.5 text-sm transition-colors hover:bg-raised hover:text-paper";
const icon = { className: "h-4 w-4 shrink-0", strokeWidth: 1.5, "aria-hidden": true } as const;

/**
 * Webflow University shell: a sticky sidebar of learning links (and, on lesson pages,
 * the lesson list) beside the page content. On phones the sidebar sits above it.
 */
export function CourseShell({
  active = null,
  sidebar,
  children,
}: {
  active?: Active;
  sidebar?: React.ReactNode;
  children: React.ReactNode;
}) {
  const link = (key: Active) => `${item} ${active === key ? "bg-raised text-paper" : "text-muted"}`;
  return (
    <div className={`${container} grid gap-8 pb-24 pt-28 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-10 md:pt-32`}>
      <aside className="md:sticky md:top-28 md:max-h-[calc(100svh-8rem)] md:self-start md:overflow-y-auto">
        <div className="hidden rounded-card border border-line bg-panel p-3 md:block">
          <p className="label px-2 pb-2 pt-1">Learn</p>
          <nav aria-label="Learning" className="flex flex-col gap-0.5">
            <Link href="/courses" className={link("courses")} aria-current={active === "courses" ? "page" : undefined}>
              <LibraryBig {...icon} /> Courses
            </Link>
            <Link
              href="/dashboard"
              className={link("dashboard")}
              aria-current={active === "dashboard" ? "page" : undefined}
            >
              <GraduationCap {...icon} /> My courses
            </Link>
          </nav>
          <p className="label mt-3 border-t border-line px-2 pb-2 pt-4">Engage</p>
          <nav aria-label="Engage" className="flex flex-col gap-0.5">
            <Link href="/#reels" className={`${item} text-muted`}>
              <Film {...icon} /> Latest reels
            </Link>
            <a
              href={`https://www.instagram.com/${INSTAGRAM_HANDLE}/`}
              target="_blank"
              rel="noreferrer"
              className={`${item} text-muted`}
            >
              <PlayCircle {...icon} /> Instagram
              <ArrowUpRight className="ml-auto h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
            </a>
          </nav>
        </div>
        {sidebar && <div className="md:mt-4">{sidebar}</div>}
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
