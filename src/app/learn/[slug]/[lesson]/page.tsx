import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyButton } from "@/components/courses/BuyButton";
import { LessonPlayer } from "@/components/player/LessonPlayer";
import { ArrowRight, CheckCircle2, Lock, PlayCircle } from "lucide-react";
import { CourseShell } from "@/components/courses/CourseShell";
import { btnSecondary } from "@/components/ui/styles";
import { getProfile } from "@/lib/auth";
import { canWatch, getCourseBySlug, getEnrolledCourseIds, getProgress } from "@/lib/data/courses";
import { formatDuration, formatPrice } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/learn/[slug]/[lesson]">): Promise<Metadata> {
  const { slug, lesson: lessonId } = await params;
  const course = await getCourseBySlug(slug);
  const lesson = course?.lessons.find((l) => l.id === lessonId);
  return lesson ? { title: `${lesson.title} · ${course!.title}` } : {};
}

export default async function LessonPage({ params }: PageProps<"/learn/[slug]/[lesson]">) {
  const { slug, lesson: lessonId } = await params;
  const course = await getCourseBySlug(slug);
  const index = course?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
  if (!course || index < 0) notFound();
  const lesson = course.lessons[index];

  const [profile, enrolledIds, progress] = await Promise.all([getProfile(), getEnrolledCourseIds(), getProgress()]);
  const enrolled = enrolledIds.has(course.id);
  const isAdmin = profile?.role === "admin";
  const open = canWatch(lesson, course, enrolled, isAdmin);
  const next = course.lessons.slice(index + 1).find((l) => canWatch(l, course, enrolled, isAdmin));
  const free = course.price_cents === 0;

  const lessons = (
    <div className="rounded-card border border-line bg-panel">
      <div className="border-b border-line p-4">
        <p className="label">Course</p>
        <Link href={`/courses/${course.slug}`} className="mt-1 block text-sm text-paper hover:underline">
          {course.title}
        </Link>
      </div>
      <h2 className="label px-4 pb-2 pt-4">Lessons</h2>
      <ol className="pb-2">
        {course.lessons.map((l, i) => {
          const current = l.id === lesson.id;
          const watchable = canWatch(l, course, enrolled, isAdmin);
          const done = progress[l.id]?.completed;
          return (
            <li key={l.id}>
              <Link
                href={`/learn/${course.slug}/${l.id}`}
                aria-current={current ? "page" : undefined}
                className={`flex items-start gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-raised ${current ? "bg-raised text-paper" : watchable ? "text-paper/85" : "text-muted"}`}
              >
                {done ? (
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-signal"
                    strokeWidth={1.5}
                    aria-label="Completed"
                  />
                ) : watchable ? (
                  <PlayCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
                ) : (
                  <Lock className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-label="Locked" />
                )}
                <span className="min-w-0 flex-1">
                  <span className="label mr-2 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  {l.title}
                </span>
                <span className="label mt-0.5 shrink-0 tabular-nums">{formatDuration(l.duration_seconds)}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );

  return (
    <CourseShell sidebar={lessons}>
      {open ? (
        <LessonPlayer
          key={lesson.id}
          lessonId={lesson.id}
          title={lesson.title}
          startAt={progress[lesson.id]?.completed ? 0 : (progress[lesson.id]?.last_position_seconds ?? 0)}
          nextHref={next ? `/learn/${course.slug}/${next.id}` : null}
        />
      ) : (
        <div className="grid-lines grid-tight grid aspect-video w-full place-items-center rounded-card border border-line bg-panel p-6">
          <div className="flex max-w-sm flex-col items-center gap-4 text-center">
            <Lock className="h-5 w-5 text-muted" strokeWidth={1.5} aria-hidden />
            <p className="label">Locked lesson</p>
            <p className="type-title">
              {free
                ? "Enrol to watch this lesson"
                : `Unlock the full course for ${formatPrice(course.price_cents, course.currency)}`}
            </p>
            <div className="w-full max-w-60">
              <BuyButton courseId={course.id} label={free ? "Enrol for free" : "Buy this course"} />
            </div>
          </div>
        </div>
      )}
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[10rem_minmax(0,1fr)]">
        <p className="label label-square">
          Lesson {String(index + 1).padStart(2, "0")} / {String(course.lessons.length).padStart(2, "0")}
        </p>
        <div>
          <h1 className="type-statement">{lesson.title}</h1>
          {open && lesson.body && (
            <div className="type-body mt-6 max-w-2xl whitespace-pre-line text-muted">{lesson.body}</div>
          )}
          {open && next && (
            <Link href={`/learn/${course.slug}/${next.id}`} className={`${btnSecondary} mt-8`}>
              Next: {next.title} <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </CourseShell>
  );
}
