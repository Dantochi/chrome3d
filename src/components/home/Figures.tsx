import { container } from "@/components/ui/styles";
import type { Course } from "@/lib/types";

/** T1 Energy figures: big thin numbers with a mono caption, all counted from the live catalogue. */
export function Figures({ courses }: { courses: Course[] }) {
  const lessons = courses.flatMap((c) => c.lessons);
  const hours = lessons.reduce((sum, l) => sum + l.duration_seconds, 0) / 3600;
  const figures: [string, string][] = [
    [String(courses.length), "Courses"],
    [String(lessons.length), "Video lessons"],
    [`${Math.round(hours * 10) / 10}h`, "Of teaching"],
    [String(lessons.filter((l) => l.is_free).length), "Free lessons"],
  ];
  return (
    <dl className={`${container} grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-12`}>
      {figures.map(([value, name], i) => (
        <div key={name} className={`md:col-span-3 ${i === 0 ? "md:col-start-1" : ""}`}>
          <dd className="type-figure">{value}</dd>
          <dt className="label mt-3">{name}</dt>
        </div>
      ))}
    </dl>
  );
}
