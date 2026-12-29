import type { SupabaseClient } from "@supabase/supabase-js";

import {
  GUEST_SECTIONS,
  type GuestProgressEntry,
  type GuestSection,
} from "@/lib/guest/progress";
import { err, ok, type Result } from "@/lib/result";
import type { Database } from "@/types/database.types";

import { saveProgress } from "./progress";

type Client = SupabaseClient<Database>;

export type ServerProgressSnapshot = {
  is_completed: boolean;
  last_section: string | null;
  score: number | null;
} | null;

export type MergedProgress = {
  isCompleted: boolean;
  lastSection: GuestSection;
  score: number | null;
};

function asGuestSection(value: string | null | undefined): GuestSection | null {
  return typeof value === "string" &&
    (GUEST_SECTIONS as readonly string[]).includes(value)
    ? (value as GuestSection)
    : null;
}

/**
 * Merge guest progress into an existing server row without ever moving the
 * learner backwards:
 *
 * - completion sticks once either side has completed the lesson;
 * - the furthest section (`discover` … `reflect`) is kept;
 * - the best quiz score is kept.
 */
export function mergeGuestProgressIntoServer(
  server: ServerProgressSnapshot,
  guest: GuestProgressEntry,
): MergedProgress {
  const serverSection = asGuestSection(server?.last_section);
  const serverIndex = serverSection
    ? GUEST_SECTIONS.indexOf(serverSection)
    : -1;
  const guestIndex = GUEST_SECTIONS.indexOf(guest.lastSection);

  const lastSection =
    serverSection !== null && serverIndex > guestIndex
      ? serverSection
      : guest.lastSection;

  const scores = [
    typeof server?.score === "number" ? server.score : null,
    guest.isCompleted ? guest.score : null,
  ].filter((value): value is number => value !== null);

  return {
    isCompleted: Boolean(server?.is_completed) || guest.isCompleted,
    lastSection,
    score: scores.length > 0 ? Math.max(...scores) : null,
  };
}

/**
 * Persist each guest entry into `user_progress` for the signed-in user.
 *
 * Duplicate-safe: every lesson is read first, merged, then upserted through
 * `saveProgress`, so repeated migrations converge on the same row. Guest quiz
 * history is summarised by its score on the progress row; individual attempts
 * are not reconstructed because per-question answers are not stored locally.
 */
export async function migrateGuestProgress(
  client: Client,
  userId: string,
  entries: GuestProgressEntry[],
): Promise<Result<{ migratedLessonIds: string[] }>> {
  const migratedLessonIds: string[] = [];

  for (const entry of entries) {
    const { data: server, error } = await client
      .from("user_progress")
      .select("is_completed, last_section, score")
      .eq("user_id", userId)
      .eq("lesson_id", entry.lessonId)
      .maybeSingle();

    if (error) {
      return err(error.message);
    }

    const merged = mergeGuestProgressIntoServer(server, entry);

    const saved = await saveProgress(client, {
      userId,
      lessonId: entry.lessonId,
      lastSection: merged.lastSection,
      isCompleted: merged.isCompleted,
      score: merged.score,
    });

    if (!saved.ok) {
      return err(saved.error);
    }

    migratedLessonIds.push(entry.lessonId);
  }

  return ok({ migratedLessonIds });
}
