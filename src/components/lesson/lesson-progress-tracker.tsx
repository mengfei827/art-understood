"use client";

import { useEffect } from "react";

import type { GuestSection } from "@/lib/guest/progress";
import { getBrowserStorage, recordGuestSection } from "@/lib/guest/storage";

export type LessonProgressTrackerProps = {
  lessonId: string;
  lessonTitle: string;
  section: GuestSection;
};

/**
 * Records that a guest has reached this lesson section. Renders nothing;
 * mounted only for visitors without an account.
 */
export function LessonProgressTracker({
  lessonId,
  lessonTitle,
  section,
}: LessonProgressTrackerProps) {
  useEffect(() => {
    const storage = getBrowserStorage();

    if (!storage) {
      return;
    }

    recordGuestSection(storage, { lessonId, lessonTitle, section });
  }, [lessonId, lessonTitle, section]);

  return null;
}
