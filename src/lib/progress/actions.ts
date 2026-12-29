"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getCurrentUser } from "@/lib/auth/session";
import type { RecordCompletionResult } from "@/lib/progress/action-types";
import { createClient } from "@/lib/supabase/server";
import { quizGradeSchema } from "@/lib/validation/learning";
import { markLessonComplete } from "@/services/progress";
import { saveQuizAttempt } from "@/services/quiz";

const completionPayloadSchema = z.object({
  lessonId: z.uuid("Invalid lesson"),
  grade: quizGradeSchema,
});

/**
 * Persist a signed-in user's finished quiz: the attempt history and the
 * lesson's completion row. Guests do not call this; their result stays in
 * local storage until they log in.
 */
export async function recordLessonCompletionAction(
  payload: unknown,
): Promise<RecordCompletionResult> {
  const parsed = completionPayloadSchema.safeParse(payload);

  if (!parsed.success) {
    return { ok: false, error: "Invalid quiz result" };
  }

  const user = await getCurrentUser();

  if (!user) {
    return { ok: false, error: "Log in to save your progress." };
  }

  const supabase = await createClient();
  const { lessonId, grade } = parsed.data;

  const attempt = await saveQuizAttempt(supabase, {
    userId: user.id,
    lessonId,
    grade,
  });

  if (!attempt.ok) {
    return { ok: false, error: attempt.error };
  }

  const progress = await markLessonComplete(supabase, {
    userId: user.id,
    lessonId,
    score: grade.score,
  });

  if (!progress.ok) {
    return { ok: false, error: progress.error };
  }

  revalidatePath("/learning");
  revalidatePath(`/lessons/${lessonId}/complete`);

  return { ok: true };
}
