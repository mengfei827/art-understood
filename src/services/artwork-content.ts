import type { SupabaseClient } from "@supabase/supabase-js";

import type { AiArtworkContent } from "@/lib/ai/artwork-schema";
import { generateArtworkContent } from "@/lib/ai/generate-artwork-content";
import { err, ok, type Result } from "@/lib/result";
import type { Database } from "@/types/database.types";

type Client = SupabaseClient<Database>;

export type EnsureArtworkContentResult =
  | { status: "skipped" }
  | { status: "generated"; lessonId: string }
  | { status: "failed"; error: string };

export type EnsureArtworkContentInput = {
  artworkId: string;
  /** The request's client; used for the read-only existence check. */
  readClient: Client;
  /** Service-role client; writing content needs it because RLS only grants reads. */
  adminClient: Client;
  /** Injectable for tests. */
  generate?: typeof generateArtworkContent;
};

type ArtworkForGeneration = {
  id: string;
  title: string;
  slug: string;
  artistId: string | null;
  movementId: string | null;
};

/** Lowercase, accent-free, hyphenated identifier derived from a name. */
export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toSlug(value: string, prefix: string): string {
  return slugify(value) || `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function formatSymbolism(content: AiArtworkContent): string {
  return content.symbolism
    .map((item) => `${item.symbol}: ${item.interpretation}`)
    .join("\n\n");
}

function formatReflection(questions: string[]): string {
  return questions
    .map((question, index) => `${index + 1}. ${question}`)
    .join("\n");
}

async function rollbackLesson(client: Client, lessonId: string) {
  // Deleting the lesson cascades to its sections, observations, and quiz.
  await client.from("lessons").delete().eq("id", lessonId);
}

/**
 * Write the AI-generated lesson to the content tables.
 *
 * Artists and movements are reused when the artwork already references one;
 * otherwise an existing row with the same slug is reused before a new one is
 * inserted. The lesson slug is derived from the artwork slug, so the unique
 * constraint stops a second concurrent request from creating a duplicate lesson.
 */
export async function persistArtworkContent(
  client: Client,
  artwork: ArtworkForGeneration,
  content: AiArtworkContent,
): Promise<Result<{ lessonId: string }>> {
  const correctOption = content.quiz.options.find(
    (option) =>
      option.id === content.quiz.correct_answer ||
      option.text === content.quiz.correct_answer,
  );

  if (!correctOption) {
    return err("The AI quiz has no option matching its correct answer");
  }

  let artistId = artwork.artistId;
  if (!artistId && content.artist) {
    const slug = toSlug(content.artist, "artist");
    const { data: existing, error: lookupError } = await client
      .from("artists")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (lookupError) {
      return err(lookupError.message);
    }

    if (existing) {
      artistId = existing.id;
    } else {
      const { data, error } = await client
        .from("artists")
        .insert({
          name: content.artist,
          slug,
          nationality: content.artist_nationality,
          biography: content.artist_biography,
          birth_year: content.artist_birth_year,
          death_year: content.artist_death_year,
        })
        .select("id")
        .single();

      if (error) {
        return err(error.message);
      }

      artistId = data.id;
    }
  }

  let movementId = artwork.movementId;
  if (!movementId && content.movement) {
    const slug = toSlug(content.movement, "movement");
    const { data: existing, error: lookupError } = await client
      .from("art_movements")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (lookupError) {
      return err(lookupError.message);
    }

    if (existing) {
      movementId = existing.id;
    } else {
      const { data, error } = await client
        .from("art_movements")
        .insert({
          name: content.movement,
          slug,
          description: content.movement_description,
          start_year: content.movement_start_year,
          end_year: content.movement_end_year,
        })
        .select("id")
        .single();

      if (error) {
        return err(error.message);
      }

      movementId = data.id;
    }
  }

  const artworkPatch: Database["public"]["Tables"]["artworks"]["Update"] = {
    updated_at: new Date().toISOString(),
  };

  if (artistId) {
    artworkPatch.artist_id = artistId;
  }

  if (movementId) {
    artworkPatch.movement_id = movementId;
  }

  if (content.year !== null) {
    artworkPatch.year_created = content.year;
  }

  if (content.medium !== null) {
    artworkPatch.medium = content.medium;
  }

  if (content.dimensions !== null) {
    artworkPatch.dimensions = content.dimensions;
  }

  if (content.description !== null) {
    artworkPatch.description = content.description;
  }

  if (content.location !== null) {
    artworkPatch.museum_name = content.location;
  }
  const { error: artworkError } = await client
    .from("artworks")
    .update(artworkPatch)
    .eq("id", artwork.id);
  if (artworkError) {
    return err(artworkError.message);
  }

  const now = new Date().toISOString();
  const introduction = content.description ?? "";
  const significance = content.impact ?? "";

  const { data: lesson, error: lessonError } = await client
    .from("lessons")
    .insert({
      artwork_id: artwork.id,
      title: `Learn about ${artwork.title}`,
      slug: `${artwork.slug}-introduction`,
      introduction,
      significance,
      estimated_minutes: 5,
      difficulty: "beginner",
      is_published: true,
      published_at: now,
    })
    .select("id")
    .single();
  if (lessonError) {
    return err(lessonError.message);
  }

  const lessonId = lesson.id;

  const sections = [
    {
      section_type: "discover" as const,
      title: "Discover",
      content: content.description ?? introduction,
      sort_order: 1,
    },
    {
      section_type: "observe" as const,
      title: "Observe",
      content:
        "Take a closer look at the painting. Notice its composition, colors, forms, and the way your eye moves through the scene.",
      sort_order: 2,
    },
    {
      section_type: "understand" as const,
      title: "Understand",
      content: formatSymbolism(content) || significance,
      sort_order: 3,
    },
    {
      section_type: "reflect" as const,
      title: "Reflect",
      content:
        formatReflection(content.questions) || "What did you notice first?",
      sort_order: 4,
    },
  ];

  const { error: sectionsError } = await client
    .from("lesson_sections")
    .insert(sections.map((section) => ({ ...section, lesson_id: lessonId })));

  if (sectionsError) {
    await rollbackLesson(client, lessonId);
    return err(sectionsError.message);
  }

  if (content.analysis.length > 0) {
    const { error: observationsError } = await client
      .from("observations")
      .insert(
        content.analysis.slice(0, 3).map((item, index) => ({
          lesson_id: lessonId,
          title: item.element,
          content: item.explanation,
          sort_order: index + 1,
        })),
      );

    if (observationsError) {
      await rollbackLesson(client, lessonId);
      return err(observationsError.message);
    }
  }

  const { data: question, error: questionError } = await client
    .from("quiz_questions")
    .insert({
      lesson_id: lessonId,
      question: content.quiz.question,
      explanation: content.quiz.explanation,
      sort_order: 1,
    })
    .select("id")
    .single();

  if (questionError) {
    await rollbackLesson(client, lessonId);
    return err(questionError.message);
  }

  const { error: optionsError } = await client.from("quiz_options").insert(
    content.quiz.options.map((option, index) => ({
      question_id: question.id,
      option_text: option.text,
      is_correct: option.id === correctOption.id,
      sort_order: index + 1,
    })),
  );

  if (optionsError) {
    await rollbackLesson(client, lessonId);
    return err(optionsError.message);
  }

  return ok({ lessonId });
}

/**
 * Make sure an artwork has its lesson content.
 *
 * If the artwork already has a lesson nothing is generated — that is the
 * database check that keeps the AI call from running on every page view.
 */
export async function ensureArtworkContent({
  artworkId,
  readClient,
  adminClient,
  generate = generateArtworkContent,
}: EnsureArtworkContentInput): Promise<EnsureArtworkContentResult> {
  const { data: artwork, error } = await readClient
    .from("artworks")
    .select("id, title, slug, artist_id, movement_id, artists ( name )")
    .eq("id", artworkId)
    .maybeSingle();

  if (error) {
    return { status: "failed", error: error.message };
  }

  if (!artwork) {
    return { status: "failed", error: "Artwork not found" };
  }

  const { data: existingLessons, error: lessonError } = await readClient
    .from("lessons")
    .select("id")
    .eq("artwork_id", artworkId)
    .limit(1);

  if (lessonError) {
    return { status: "failed", error: lessonError.message };
  }

  if ((existingLessons?.length ?? 0) > 0) {
    return { status: "skipped" };
  }

  const generated = await generate({
    title: artwork.title,
    artist: artwork.artists?.name ?? "Unknown artist",
  });

  if (!generated.ok) {
    return { status: "failed", error: generated.error };
  }
  const saved = await persistArtworkContent(
    adminClient,
    {
      id: artwork.id,
      title: artwork.title,
      slug: artwork.slug,
      artistId: artwork.artist_id,
      movementId: artwork.movement_id,
    },
    generated.data,
  );

  if (!saved.ok) {
    return { status: "failed", error: saved.error };
  }

  return { status: "generated", lessonId: saved.data.lessonId };
}
