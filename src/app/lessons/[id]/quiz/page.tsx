import Link from "next/link";
import { notFound } from "next/navigation";

import { EmptyState } from "@/components/common/empty-state";
import { LessonError, LessonLayout } from "@/components/lesson/lesson-layout";
import { QuizPlayer } from "@/components/lesson/quiz-player";
import { buttonVariants } from "@/components/ui/button";

import { loadLesson } from "../_load";

type LessonPageProps = {
  params: Promise<{ id: string }>;
};

export const instant = false;

export default async function LessonQuizPage({ params }: LessonPageProps) {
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
    <LessonLayout lesson={lesson} step="interact">
      {lesson.questions.length === 0 ? (
        <EmptyState
          title="No quiz for this lesson yet"
          description="You can still finish the lesson and see the reflection prompt."
          action={
            <Link
              href={`/lessons/${lesson.id}/complete`}
              className={buttonVariants({ variant: "outline" })}
            >
              Finish the lesson
            </Link>
          }
        />
      ) : (
        <QuizPlayer lessonId={lesson.id} questions={lesson.questions} />
      )}
    </LessonLayout>
  );
}
