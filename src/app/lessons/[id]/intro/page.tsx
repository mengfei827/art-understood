import { notFound } from "next/navigation";

import { LessonError } from "@/components/lesson/lesson-layout";
import { LessonScreen } from "@/components/lesson/lesson-screen";
import { LessonNav } from "@/components/lesson/lesson-nav";

import { loadLesson } from "../_load";

type LessonPageProps = {
  params: Promise<{ id: string }>;
};

/** Lesson screens read params and cookies, so they render per request. */
export const instant = false;

export default async function LessonIntroPage({ params }: LessonPageProps) {
  const { id } = await params;
  const result = await loadLesson(id);

  if (!result.ok) {
    return <LessonError message={result.error} />;
  }

  if (!result.data) {
    notFound();
  }

  const lesson = result.data;

  return (
    <LessonScreen lesson={lesson} step="discover">
      <section>
        <h2 className="font-serif text-xl font-semibold">
          Artwork introduction
        </h2>
        <p className="mt-2 leading-7">{lesson.introduction}</p>
      </section>

      <section>
        <h2 className="font-serif text-xl font-semibold">
          Why the artwork is famous
        </h2>
        <p className="mt-2 leading-7">{lesson.significance}</p>
      </section>

      <LessonNav
        next={{
          href: `/lessons/${lesson.id}/observe`,
          label: "Start looking",
        }}
        back={
          lesson.artwork
            ? {
                href: `/artworks/${lesson.artwork.id}`,
                label: "Back to artwork",
              }
            : { href: "/explore", label: "Back to Explore" }
        }
      />
    </LessonScreen>
  );
}
