import type { ReactNode } from "react";

import { GuestProgressNotice } from "@/components/lesson/guest-progress-notice";
import { LessonLayout } from "@/components/lesson/lesson-layout";
import { LessonProgressTracker } from "@/components/lesson/lesson-progress-tracker";
import { getViewer } from "@/lib/auth/viewer";
import type { GuestSection } from "@/lib/guest/progress";
import type { LessonBundle } from "@/types/domain";

export type LessonScreenProps = {
  lesson: LessonBundle;
  step: GuestSection;
  children: ReactNode;
};

/**
 * Shared lesson frame for the five screens. Guests additionally get local
 * progress tracking and, on the introduction, a reminder of where they left
 * off; signed-in users do not write guest progress.
 */
export async function LessonScreen({
  lesson,
  step,
  children,
}: LessonScreenProps) {
  const { isGuest } = await getViewer();

  return (
    <LessonLayout lesson={lesson} step={step}>
      {isGuest ? (
        <>
          <LessonProgressTracker
            lessonId={lesson.id}
            lessonTitle={lesson.title}
            section={step}
          />
          {step === "discover" ? (
            <GuestProgressNotice lessonId={lesson.id} />
          ) : null}
        </>
      ) : null}

      {children}
    </LessonLayout>
  );
}
