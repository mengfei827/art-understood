import { err, ok, type Result } from "@/lib/result";
import { progressInputSchema } from "@/lib/validation/learning";
import { issueMessage } from "@/lib/validation/primitives";
import type { ProgressWithLesson, UserProgress } from "@/types/domain";

import type { SupabaseClientInstance } from "./artworks";

const PROGRESS_COLUMNS = `
  id, lesson_id, is_completed, score, last_section, completed_at, updated_at,
  lessons ( id, title, slug )
`;

/** All of a user's learning records, newest activity first. */
export async function getProgressForUser(
  client: SupabaseClientInstance,
  userId: string,
): Promise<Result<ProgressWithLesson[]>> {
  const { data, error } = await client
    .from("user_progress")
    .select(PROGRESS_COLUMNS)
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    return err(error.message);
  }

  return ok(
    (data ?? []).map((row) => ({
      id: row.id,
      lessonId: row.lesson_id,
      isCompleted: row.is_completed,
      score: row.score,
      lastSection: row.last_section,
      completedAt: row.completed_at,
      updatedAt: row.updated_at,
      lesson: row.lessons
        ? {
            id: row.lessons.id,
            title: row.lessons.title,
            slug: row.lessons.slug,
          }
        : null,
    })),
  );
}

/** A single learning record, or null when the user has not started. */
export async function getLessonProgress(
  client: SupabaseClientInstance,
  userId: string,
  lessonId: string,
): Promise<Result<UserProgress | null>> {
  const { data, error } = await client
    .from("user_progress")
    .select("*")
    .eq("user_id", userId)
    .eq("lesson_id", lessonId)
    .maybeSingle();

  if (error) {
    return err(error.message);
  }

  return ok(data);
}

/**
 * Create or update the user's progress for a lesson.
 *
 * Uses an upsert on `(user_id, lesson_id)` so callers never have to check
 * whether the row already exists.
 */
export async function saveProgress(
  client: SupabaseClientInstance,
  input: unknown,
): Promise<Result<UserProgress>> {
  const parsed = progressInputSchema.safeParse(input);

  if (!parsed.success) {
    return err(issueMessage(parsed.error));
  }

  const { userId, lessonId, lastSection, isCompleted, score } = parsed.data;
  const now = new Date().toISOString();

  // Only send the fields the caller actually set, so a partial update (for
  // example "the user reached the Observe step") does not reset completion.
  const { data, error } = await client
    .from("user_progress")
    .upsert(
      {
        user_id: userId,
        lesson_id: lessonId,
        updated_at: now,
        ...(lastSection !== undefined ? { last_section: lastSection } : {}),
        ...(isCompleted !== undefined
          ? {
              is_completed: isCompleted,
              completed_at: isCompleted ? now : null,
            }
          : {}),
        ...(score !== undefined ? { score } : {}),
      },
      { onConflict: "user_id,lesson_id" },
    )
    .select()
    .single();

  if (error) {
    return err(error.message);
  }

  return ok(data);
}

/** Mark a lesson finished, storing the quiz result when one is available. */
export async function markLessonComplete(
  client: SupabaseClientInstance,
  input: unknown,
): Promise<Result<UserProgress>> {
  return saveProgress(client, {
    ...(typeof input === "object" && input !== null ? input : {}),
    isCompleted: true,
  });
}
