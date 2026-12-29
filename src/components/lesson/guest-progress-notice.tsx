"use client";

import Link from "next/link";

import { LESSON_STEPS } from "@/lib/constants/site";
import { resumeHref } from "@/lib/guest/routes";
import { useGuestProgressStore } from "@/lib/guest/use-guest-progress";

/** Shows the guest where they left off on this lesson, from local storage. */
export function GuestProgressNotice({ lessonId }: { lessonId: string }) {
  const store = useGuestProgressStore();
  const entry =
    store.entries.find((candidate) => candidate.lessonId === lessonId) ?? null;

  if (!entry) {
    return null;
  }

  const step = LESSON_STEPS.find(
    (candidate) => candidate.type === entry.lastSection,
  );

  return (
    <section
      aria-label="Your progress on this device"
      className="rounded-lg border border-border bg-muted/50 p-4 text-sm"
    >
      <p>
        {entry.isCompleted && entry.score !== null
          ? `You completed this lesson on this device with ${entry.score}%.`
          : `You reached ${step?.label ?? entry.lastSection} on this device.`}{" "}
        <Link
          href={resumeHref(entry)}
          className="font-medium text-primary underline underline-offset-4"
        >
          Continue
        </Link>
      </p>
    </section>
  );
}
