import { err, ok, type Result } from "@/lib/result";
import type { LessonBundle, LessonSummary } from "@/types/domain";

import type { SupabaseClientInstance } from "./artworks";

const SUMMARY_COLUMNS = `
  id, title, slug, introduction, estimated_minutes, difficulty,
  artworks ( id, title, image_url, artists ( id, name ) )
`;

const BUNDLE_COLUMNS = `
  id, title, slug, introduction, significance, estimated_minutes, difficulty, is_published,
  artworks ( id, title, image_url, image_alt_text, artists ( id, name ) ),
  lesson_sections ( id, section_type, title, content, sort_order ),
  observations ( id, title, content, sort_order ),
  quiz_questions ( id, question, explanation, sort_order,
    quiz_options ( id, option_text, is_correct, sort_order )
  )
`;

/** Published lessons for a browse or learning list. */
export async function listPublishedLessons(
  client: SupabaseClientInstance,
): Promise<Result<LessonSummary[]>> {
  const { data, error } = await client
    .from("lessons")
    .select(SUMMARY_COLUMNS)
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error) {
    return err(error.message);
  }

  return ok(
    (data ?? []).map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      introduction: row.introduction,
      estimatedMinutes: row.estimated_minutes,
      difficulty: row.difficulty,
      artwork: row.artworks
        ? {
            id: row.artworks.id,
            title: row.artworks.title,
            imageUrl: row.artworks.image_url,
            artistName: row.artworks.artists?.name ?? null,
          }
        : null,
    })),
  );
}

/**
 * Everything a lesson screen needs, in one round trip: the lesson text, its
 * steps, the three observations, and the quiz with options.
 */
export async function getLessonById(
  client: SupabaseClientInstance,
  id: string,
): Promise<Result<LessonBundle>> {
  const { data, error } = await client
    .from("lessons")
    .select(BUNDLE_COLUMNS)
    .eq("id", id)
    .single();

  if (error) {
    return err(error.message);
  }

  const steps = [...(data.lesson_sections ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  );

  return ok({
    id: data.id,
    title: data.title,
    slug: data.slug,
    introduction: data.introduction,
    significance: data.significance,
    estimatedMinutes: data.estimated_minutes,
    difficulty: data.difficulty,
    artwork: data.artworks
      ? {
          id: data.artworks.id,
          title: data.artworks.title,
          imageUrl: data.artworks.image_url,
          artistName: data.artworks.artists?.name ?? null,
        }
      : null,
    steps: steps.map((step) => ({
      id: step.id,
      type: step.section_type,
      title: step.title,
      content: step.content,
    })),
    observations: [...(data.observations ?? [])]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((observation) => ({
        id: observation.id,
        title: observation.title,
        content: observation.content,
      })),
    questions: [...(data.quiz_questions ?? [])]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((question) => ({
        id: question.id,
        question: question.question,
        explanation: question.explanation,
        options: [...(question.quiz_options ?? [])]
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((option) => ({
            id: option.id,
            text: option.option_text,
            isCorrect: option.is_correct,
          })),
      })),
  });
}
