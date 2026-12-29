import { notFound } from "next/navigation";

import { EmptyState } from "@/components/common/empty-state";
import { LessonError } from "@/components/lesson/lesson-layout";
import { LessonScreen } from "@/components/lesson/lesson-screen";
import { LessonNav } from "@/components/lesson/lesson-nav";
import { sectionsOfType } from "@/lib/lesson";

import { loadLesson } from "../_load";

type LessonPageProps = {
  params: Promise<{ id: string }>;
};

export const instant = false;

export default async function LessonObservePage({ params }: LessonPageProps) {
  const { id } = await params;
  const result = await loadLesson(id);

  if (!result.ok) {
    return <LessonError message={result.error} />;
  }

  if (!result.data) {
    notFound();
  }

  const lesson = result.data;
  const [preface] = sectionsOfType(lesson, "observe");

  return (
    <LessonScreen lesson={lesson} step="observe">
      <section>
        <h2 className="font-serif text-xl font-semibold">Look closer</h2>
        <p className="mt-2 leading-7 text-muted-foreground">
          {preface?.content ??
            "Take your time with each detail before moving on."}
        </p>
      </section>

      {lesson.observations.length === 0 ? (
        <EmptyState
          title="No observations yet"
          description="This lesson does not have its visual details yet."
        />
      ) : (
        <ol className="space-y-4">
          {lesson.observations.map((observation, index) => (
            <li
              key={observation.id}
              className="rounded-lg border border-border bg-card p-5"
            >
              <p className="text-xs font-medium tracking-wider text-primary uppercase">
                Observation {index + 1}
              </p>
              <h3 className="mt-1 font-serif text-lg font-semibold">
                {observation.title}
              </h3>
              <p className="mt-2 leading-7">{observation.content}</p>
            </li>
          ))}
        </ol>
      )}

      <LessonNav
        next={{
          href: `/lessons/${lesson.id}/understand`,
          label: "Understand the context",
        }}
        back={{ href: `/lessons/${lesson.id}/intro`, label: "Back to intro" }}
      />
    </LessonScreen>
  );
}
