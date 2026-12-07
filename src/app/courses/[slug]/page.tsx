import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyButton } from "@/components/courses/BuyButton";
import { CourseCover } from "@/components/courses/CourseCover";
import { CourseShell } from "@/components/courses/CourseShell";
import { Lock } from "lucide-react";
import { btnPrimary, panel } from "@/components/ui/styles";
import { getProfile } from "@/lib/auth";
import { canWatch, courseRuntime, getCourseBySlug, getEnrolledCourseIds } from "@/lib/data/courses";
import { formatDuration, formatPrice, formatRuntime } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const course = await getCourseBySlug((await params).slug);
  return course ? { title: course.title, description: course.summary } : {};
}

export default async function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();
  const [profile, enrolledIds] = await Promise.all([getProfile(), getEnrolledCourseIds()]);
  const enrolled = enrolledIds.has(course.id);
  const isAdmin = profile?.role === "admin";
  const free = course.price_cents === 0;

  return (
    <CourseShell active="courses">
      <nav aria-label="Breadcrumb" className="label flex items-center gap-2">
        <Link href="/courses" className="hover:!text-paper">
          Courses
        </Link>
        <span aria-hidden>/</span>
        <span className="text-paper">{course.topic}</span>
      </nav>
      <h1 className="type-display mt-6 max-w-4xl">{course.title}</h1>
      <p className="type-statement mt-6 max-w-3xl text-muted">{course.summary}</p>

      <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <CourseCover slug={course.slug} topic={course.topic} className="aspect-[16/9] rounded-card" />
          <dl className={`${panel} mt-4 grid grid-cols-3 divide-x divide-line`}>
            {[
              ["Level", course.level],
              ["Lessons", String(course.lessons.length)],
              ["Runtime", formatRuntime(courseRuntime(course))],
            ].map(([k, v]) => (
              <div key={k} className="px-5 py-4">
                <dt className="label">{k}</dt>
                <dd className="mt-1 text-sm text-paper">{v}</dd>
              </div>
            ))}
          </dl>

          {course.description && (
            <section
              aria-labelledby="about"
              className="mt-16 grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[10rem_minmax(0,1fr)]"
            >
              <h2 id="about" className="label label-square">
                About
              </h2>
              <p className="type-body max-w-2xl text-muted">{course.description}</p>
            </section>
          )}

          <section
            aria-labelledby="curriculum"
            className="mt-16 grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[10rem_minmax(0,1fr)]"
          >
            <h2 id="curriculum" className="label label-square">
              Curriculum
            </h2>
            <ol className="border-t border-line">
              {course.lessons.length === 0 && <li className="py-5 text-sm text-muted">Lessons are on their way.</li>}
              {course.lessons.map((lesson, i) => {
                const open = canWatch(lesson, course, enrolled, isAdmin);
                const row = (
                  <>
                    <span className="label w-6 shrink-0 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="min-w-0 flex-1 truncate text-[15px]">{lesson.title}</span>
                    {lesson.is_free && !enrolled && <span className="label !text-signal">Free</span>}
                    {!open && <Lock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-label="Locked" />}
                    <span className="label w-10 shrink-0 text-right tabular-nums">
                      {formatDuration(lesson.duration_seconds)}
                    </span>
                  </>
                );
                return (
                  <li key={lesson.id} className="border-b border-line">
                    {open ? (
                      <Link
                        href={`/learn/${course.slug}/${lesson.id}`}
                        className="flex items-center gap-4 px-2 py-4 transition-colors hover:bg-panel"
                      >
                        {row}
                      </Link>
                    ) : (
                      <div className="flex items-center gap-4 px-2 py-4 text-muted">{row}</div>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className={`${panel} flex flex-col gap-5 p-6`}>
            <p className="label">{free ? "Free course" : "One payment"}</p>
            <p className={`type-figure !text-6xl ${free ? "text-signal" : ""}`}>
              {formatPrice(course.price_cents, course.currency)}
            </p>
            {enrolled || isAdmin ? (
              <Link href={`/learn/${course.slug}`} className={`${btnPrimary} w-full`}>
                {enrolled ? "Continue learning" : "Open course"}
              </Link>
            ) : (
              <BuyButton courseId={course.id} label={free ? "Enrol for free" : "Buy this course"} />
            )}
            <p className="border-t border-line pt-5 text-sm leading-relaxed text-muted">
              Yours to keep. Watch here on the site, on any device. The first lesson is free.
            </p>
          </div>
        </aside>
      </div>
    </CourseShell>
  );
}
