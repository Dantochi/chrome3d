import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { card, metaStrip } from "@/components/ui/styles";
import { courseRuntime } from "@/lib/data/courses";
import { formatPrice, formatRuntime } from "@/lib/format";
import type { Course } from "@/lib/types";
import { CourseCover } from "./CourseCover";

/**
 * Webflow University course card: art, title, description, then a meta strip
 * ("Beginner | 1h 24m | price | →"). `layout="row"` is the list view.
 */
export function CourseCard({
  course,
  owned = false,
  index,
  layout = "grid",
}: {
  course: Course;
  owned?: boolean;
  index?: number;
  layout?: "grid" | "row";
}) {
  const free = course.price_cents === 0;
  const row = layout === "row";
  return (
    <Link href={`/courses/${course.slug}`} className={`${card} ${row ? "sm:flex-row" : ""} h-full`}>
      <CourseCover
        slug={course.slug}
        topic={course.topic}
        index={index}
        className={row ? "aspect-[16/9] sm:aspect-auto sm:w-64 sm:shrink-0" : "aspect-[16/10]"}
      />
      <div className="flex flex-1 flex-col">
        <div className="flex flex-1 flex-col gap-2 p-5 md:p-6">
          <h3 className="type-title">{course.title}</h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-muted">{course.summary}</p>
        </div>
        <div className={metaStrip}>
          <span className="flex flex-1 items-center px-5 py-3 md:px-6">{course.level}</span>
          <span className="flex items-center border-l border-ink/60 px-4 tabular-nums">
            {formatRuntime(courseRuntime(course))}
          </span>
          <span className={`flex items-center border-l border-ink/60 px-4 ${owned ? "text-paper" : free ? "text-signal" : "text-paper"}`}>
            {owned ? "Enrolled" : formatPrice(course.price_cents, course.currency)}
          </span>
          <span className="grid w-11 place-items-center border-l border-ink/60 transition-colors group-hover:bg-paper group-hover:text-ink">
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}
