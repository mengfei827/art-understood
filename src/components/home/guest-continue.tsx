"use client";

import Link from "next/link";

import { resumeHref } from "@/lib/guest/routes";
import { useGuestProgressStore } from "@/lib/guest/use-guest-progress";

/** Home-page reminder of the lessons a guest started on this device. */
export function GuestContinueLearning() {
  const store = useGuestProgressStore();
  const entries = store.entries;

  if (entries.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Continue learning"
      className="mb-8 rounded-lg border border-border bg-card p-5"
    >
      <h2 className="font-serif text-lg font-semibold">Continue learning</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Your progress is saved on this device.
      </p>

      <ul className="mt-4 space-y-2">
        {entries.slice(0, 3).map((entry) => (
          <li
            key={entry.lessonId}
            className="flex flex-wrap items-center justify-between gap-2"
          >
            <span className="font-medium">{entry.lessonTitle}</span>
            <Link
              href={resumeHref(entry)}
              className="text-sm font-medium text-primary underline underline-offset-4"
            >
              {entry.isCompleted ? "Review" : "Continue"}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
