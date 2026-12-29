import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingState } from "@/components/common/loading-state";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { LESSON_STEPS } from "@/lib/constants/site";
import { lessonSectionPath } from "@/lib/lesson";
import { createClient } from "@/lib/supabase/server";
import { getProgressForUser } from "@/services/progress";

export const metadata: Metadata = {
  title: "Learning",
  description: "Lessons you have started and completed.",
};

export const instant = false;

export default function LearningPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
          Your learning
        </h1>
        <p className="mt-2 text-muted-foreground">
          Lessons you have started and completed.
        </p>
      </header>

      <Suspense fallback={<LoadingState label="Loading your progress..." />}>
        <LearningList />
      </Suspense>
    </div>
  );
}

function sectionLabel(section: string | null): string {
  return (
    LESSON_STEPS.find((step) => step.type === section)?.label ?? "the beginning"
  );
}

async function LearningList() {
  const user = await requireUser("/learning");
  const supabase = await createClient();
  const result = await getProgressForUser(supabase, user.id);
  console.log("LearningList result", result);

  if (!result.ok) {
    return (
      <ErrorState title="Could not load your progress" message={result.error} />
    );
  }

  if (result.data.length === 0) {
    return (
      <EmptyState
        title="No lessons yet"
        description="Start a lesson from Explore and your progress will appear here."
        action={
          <Link href="/explore" className={buttonVariants()}>
            Explore artworks
          </Link>
        }
      />
    );
  }

  return (
    <ul className="space-y-4">
      {result.data.map((record) => (
        <li
          key={record.id}
          className="rounded-lg border border-border bg-card p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-wider text-primary uppercase">
                {record.isCompleted ? "Completed" : "In progress"}
              </p>

              <h2 className="mt-1 font-serif text-lg font-semibold">
                {record.lesson?.title ?? "Lesson"}
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                {record.isCompleted
                  ? record.score !== null
                    ? `Score: ${record.score}%`
                    : "Completed"
                  : `Reached ${sectionLabel(record.lastSection)}`}
              </p>
            </div>

            <Link
              href={lessonSectionPath(
                record.lessonId,
                record.lastSection,
                record.isCompleted,
              )}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              {record.isCompleted ? "Review" : "Continue"}
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
