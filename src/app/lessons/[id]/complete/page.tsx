import Link from "next/link";
import { notFound } from "next/navigation";

import { LessonError } from "@/components/lesson/lesson-layout";
import { LessonScreen } from "@/components/lesson/lesson-screen";
import { buttonVariants } from "@/components/ui/button";
import {
  lessonScoreMessage,
  parseQuizResult,
  sectionsOfType,
} from "@/lib/lesson";

import { loadLesson } from "../_load";

type LessonPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    score?: string;
    correct?: string;
    total?: string;
  }>;
};

export const instant = false;

export default async function LessonCompletePage({
  params,
  searchParams,
}: LessonPageProps) {
  const { id } = await params;
  const search = await searchParams;
  const result = await loadLesson(id);

  if (!result.ok) {
    return <LessonError message={result.error} />;
  }

  if (!result.data) {
    notFound();
  }

  const lesson = result.data;
  const quizResult = parseQuizResult(search);
  const [reflection] = sectionsOfType(lesson, "reflect");

  return (
    <LessonScreen lesson={lesson} step="reflect">
      <section className="text-center">
        <p className="text-sm font-medium tracking-[0.25em] text-primary uppercase">
          Lesson complete
        </p>

        {quizResult ? (
          <>
            <p className="mt-4 font-serif text-6xl font-semibold">
              {quizResult.score}%
            </p>
            <p className="mt-2 text-muted-foreground">
              {quizResult.correct} of {quizResult.total} correct
            </p>
            <p className="mx-auto mt-4 max-w-md leading-7">
              {lessonScoreMessage(quizResult.score)}
            </p>
          </>
        ) : (
          <p className="mx-auto mt-4 max-w-md leading-7">
            You reached the end of this lesson.
          </p>
        )}
      </section>

      {reflection ? (
        <section className="rounded-lg border border-border bg-card p-6">
          <h2 className="font-serif text-xl font-semibold">
            Reflection prompt
          </h2>
          <p className="mt-2 leading-7 whitespace-pre-line">
            {reflection.content}
          </p>
        </section>
      ) : null}

      <div className="flex flex-wrap items-center justify-center gap-3 border-t border-border pt-6">
        <Link href="/explore" className={buttonVariants()}>
          Explore another artwork
        </Link>

        {lesson.artwork ? (
          <Link
            href={`/artworks/${lesson.artwork.id}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Back to the artwork
          </Link>
        ) : null}

        {quizResult ? (
          <Link
            href={`/lessons/${lesson.id}/quiz`}
            className={buttonVariants({ variant: "ghost" })}
          >
            Retake the quiz
          </Link>
        ) : null}
      </div>
    </LessonScreen>
  );
}
