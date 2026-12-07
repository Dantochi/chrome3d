import type { Metadata } from "next";
import Link from "next/link";
import { CourseCover } from "@/components/courses/CourseCover";
import { ArrowRight } from "lucide-react";
import { CourseShell } from "@/components/courses/CourseShell";
import { btnPrimary, card, metaStrip, panel } from "@/components/ui/styles";
import { getProfile } from "@/lib/auth";
import { getCourses, getEnrolledCourseIds, getProgress } from "@/lib/data/courses";

export const metadata: Metadata = { title: "My courses" };

export default async function Dashboard() {
  const [profile, courses, enrolledIds, progress] = await Promise.all([
    getProfile(),
    getCourses(),
    getEnrolledCourseIds(),
    getProgress(),
  ]);
  const mine = courses.filter((c) => enrolledIds.has(c.id));

  const first = profile?.full_name?.split(" ")[0];
  return (
    <CourseShell active="dashboard">
      <p className="label label-square">{first ? `Welcome back, ${first}` : "Welcome back"}</p>
      <h1 className="type-display mt-6">My courses</h1>
      {mine.length === 0 ? (
        <div className={`${panel} mt-12 flex flex-col items-start gap-5 p-8`}>
          <p className="type-title">No courses yet</p>
          <p className="type-body max-w-md text-muted">Courses you buy or enrol in appear here, with your progress saved.</p>
          <Link href="/courses" className={btnPrimary}>
            Browse courses
          </Link>
        </div>
      ) : (
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {mine.map((course) => {
            const done = course.lessons.filter((l) => progress[l.id]?.completed).length;
            const pct = course.lessons.length ? Math.round((done / course.lessons.length) * 100) : 0;
            return (
              <li key={course.id}>
                <Link href={`/learn/${course.slug}`} className={`${card} h-full`}>
                  <CourseCover slug={course.slug} topic={course.topic} className="aspect-[16/10]" />
                  <div className="flex flex-1 flex-col gap-4 p-5 md:p-6">
                    <h2 className="type-title">{course.title}</h2>
                    <div
                      className="mt-auto h-1 overflow-hidden rounded-full bg-ink"
                      role="progressbar"
                      aria-label={`${course.title} progress`}
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div className="h-full bg-signal" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <div className={metaStrip}>
                    <span className="flex flex-1 items-center px-5 py-3 md:px-6">
                      {done} of {course.lessons.length} lessons
                    </span>
                    <span className="flex items-center border-l border-ink/60 px-4 tabular-nums">{pct}%</span>
                    <span className="grid w-11 place-items-center border-l border-ink/60 transition-colors group-hover:bg-paper group-hover:text-ink">
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </CourseShell>
  );
}
