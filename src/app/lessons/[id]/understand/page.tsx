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

export default async function LessonUnderstandPage({
  params,
}: LessonPageProps) {
  const { id } = await params;
  const result = await loadLesson(id);

  if (!result.ok) {
    return <LessonError message={result.error} />;
  }

  if (!result.data) {
    notFound();
  }

  const lesson = result.data;
  const sections = sectionsOfType(lesson, "understand");

  return (
    <LessonScreen lesson={lesson} step="understand">
      {sections.length === 0 ? (
        <EmptyState
          title="Context is coming soon"
          description="This lesson does not have its background notes yet."
        />
      ) : (
        sections.map((section) => (
          <section key={section.id}>
            <h2 className="font-serif text-xl font-semibold">
              {section.title}
            </h2>
            <p className="mt-2 leading-7 whitespace-pre-line">
              {section.content}
            </p>
          </section>
        ))
      )}

      <LessonNav
        next={{ href: `/lessons/${lesson.id}/quiz`, label: "Take the quiz" }}
        back={{
          href: `/lessons/${lesson.id}/observe`,
          label: "Back to Observe",
        }}
      />
    </LessonScreen>
  );
}
