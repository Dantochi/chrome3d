import type { Metadata } from "next";
import Link from "next/link";
import { LayoutGrid, List, Search } from "lucide-react";
import { CourseCard } from "@/components/courses/CourseCard";
import { CourseFilters } from "@/components/courses/CourseFilters";
import { CourseShell } from "@/components/courses/CourseShell";
import { field } from "@/components/ui/styles";
import { getCourses, getEnrolledCourseIds } from "@/lib/data/courses";

export const metadata: Metadata = { title: "Courses" };

const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const PRICES = ["Free", "Paid"];

const list = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

/** Webflow University course library: title, search, grid/list toggle and a filter column. */
export default async function CoursesPage({ searchParams }: PageProps<"/courses">) {
  const params = await searchParams;
  const q = String(list(params.q)[0] ?? "").trim();
  const view = list(params.view)[0] === "list" ? "list" : "grid";
  const selected = { level: list(params.level), topic: list(params.topic), price: list(params.price) };

  const [courses, enrolled] = await Promise.all([getCourses(), getEnrolledCourseIds()]);
  const topics = [...new Set(courses.map((c) => c.topic))].sort();
  const needle = q.toLowerCase();
  const shown = courses.filter(
    (c) =>
      (!needle || `${c.title} ${c.summary} ${c.topic}`.toLowerCase().includes(needle)) &&
      (!selected.level.length || selected.level.includes(c.level)) &&
      (!selected.topic.length || selected.topic.includes(c.topic)) &&
      (!selected.price.length || selected.price.includes(c.price_cents === 0 ? "Free" : "Paid")),
  );

  const viewHref = (v: string) => {
    const next = new URLSearchParams();
    for (const [k, vals] of Object.entries({ ...selected, q: q ? [q] : [] })) vals.forEach((x) => next.append(k, x));
    if (v === "list") next.set("view", "list");
    const s = next.toString();
    return s ? `/courses?${s}` : "/courses";
  };
  const toggle = (v: string) =>
    `grid h-11 w-11 place-items-center transition-colors ${view === v ? "bg-paper text-ink" : "text-muted hover:text-paper"}`;

  return (
    <CourseShell active="courses">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-12 xl:grid-cols-[minmax(0,1fr)_13rem]">
        <div className="min-w-0 xl:col-start-1">
          <p className="label label-square">Course library</p>
          <h1 className="type-display mt-6">Courses</h1>
          <p className="type-body mt-6 max-w-xl text-muted">
            Watch on the site, at your own pace. Every course opens with a free lesson.
          </p>

          <div className="mt-10 flex gap-2">
            <form action="/courses" role="search" className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                strokeWidth={1.5}
                aria-hidden
              />
              <input
                name="q"
                defaultValue={q}
                placeholder="Search courses"
                aria-label="Search courses"
                className={`${field} pl-9`}
              />
              {view === "list" && <input type="hidden" name="view" value="list" />}
              {Object.entries(selected).flatMap(([k, vals]) =>
                vals.map((x) => <input key={k + x} type="hidden" name={k} value={x} />),
              )}
            </form>
            <div className="flex overflow-hidden rounded-control border border-line" role="group" aria-label="Layout">
              <Link
                href={viewHref("grid")}
                className={toggle("grid")}
                aria-label="Grid view"
                aria-current={view === "grid" ? "true" : undefined}
              >
                <LayoutGrid className="h-4 w-4" strokeWidth={1.5} aria-hidden />
              </Link>
              <Link
                href={viewHref("list")}
                className={`${toggle("list")} border-l border-line`}
                aria-label="List view"
                aria-current={view === "list" ? "true" : undefined}
              >
                <List className="h-4 w-4" strokeWidth={1.5} aria-hidden />
              </Link>
            </div>
          </div>
        </div>

        <aside className="mt-6 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:mt-0 xl:pt-2" aria-label="Filters">
          <CourseFilters
            groups={[
              ["Levels", "level", LEVELS],
              ["Topics", "topic", topics],
              ["Price", "price", PRICES],
            ]}
            selected={selected}
            view={view}
            q={q}
          />
        </aside>

        <div className="min-w-0 xl:col-start-1 xl:row-start-2">
          <h2 className="label mt-10" aria-live="polite">
            {shown.length} {shown.length === 1 ? "course" : "courses"}
          </h2>
          {shown.length === 0 ? (
            <p className="type-body mt-6 text-muted">No courses match. Clear a filter or try another search.</p>
          ) : (
            <ul className={`mt-4 grid gap-4 ${view === "grid" ? "sm:grid-cols-2 2xl:grid-cols-3" : ""}`}>
              {shown.map((course) => (
                <li key={course.id}>
                  <CourseCard
                    course={course}
                    index={courses.indexOf(course)}
                    owned={enrolled.has(course.id)}
                    layout={view === "list" ? "row" : "grid"}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </CourseShell>
  );
}
