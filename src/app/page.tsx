import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CourseCard } from "@/components/courses/CourseCard";
import { Hero } from "@/components/hero/Hero";
import { Figures } from "@/components/home/Figures";
import { Process } from "@/components/home/Process";
import { ReelsRail } from "@/components/site/ReelsRail";
import { SplitRow } from "@/components/site/SplitRow";
import { btnSecondary, container, section, textLink } from "@/components/ui/styles";
import { getCourses, getEnrolledCourseIds } from "@/lib/data/courses";

export default async function Home() {
  const [courses, enrolled] = await Promise.all([getCourses(), getEnrolledCourseIds()]);
  return (
    <>
      <Hero />

      <section aria-labelledby="mission" className={`border-b border-line ${section}`}>
        <SplitRow label="Mission">
          <h2 id="mission" className="type-statement">
            Chrome3d teaches the whole additive workflow, from a blank CAD file to a finished part. Every course is
            filmed on working machines by people who print for a living.
          </h2>
          <Link href="/courses" className={`${textLink} mt-8`}>
            How the courses work <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
          </Link>
        </SplitRow>
        <div className="mt-24 md:mt-32">
          <h3 className="sr-only">The catalogue in numbers</h3>
          <Figures courses={courses} />
        </div>
      </section>

      <Process />

      <section aria-labelledby="featured" className={`border-b border-line ${section}`}>
        <SplitRow label="Courses">
          <h2 id="featured" className="type-statement">
            Start printing with intent. Each course opens with a free lesson you can watch right here.
          </h2>
        </SplitRow>
        <div className={`${container} mt-16`}>
          <div className="flex items-end justify-between gap-6">
            <h3 className="type-title">Featured courses</h3>
            <Link href="/courses" className={textLink}>
              Explore all courses <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
            </Link>
          </div>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.slice(0, 3).map((course, i) => (
              <li key={course.id}>
                <CourseCard course={course} index={i} owned={enrolled.has(course.id)} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ReelsRail />

      <section aria-labelledby="closing" className={`grid-lines ${section}`}>
        <div className={container}>
          <h2 id="closing" className="type-display-xl">
            Your first
            <br />
            lesson is free.
          </h2>
        </div>
        <SplitRow label="Get started" className="mt-16">
          <p className="type-statement text-muted">Watch it here on the site, then decide.</p>
          <Link href="/courses" className={`${btnSecondary} mt-8`}>
            Browse courses <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden />
          </Link>
        </SplitRow>
      </section>
    </>
  );
}
