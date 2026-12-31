import { z } from "zod";

/** Trimmed text, with empty strings normalised to null. */
const nullableText = z
  .string()
  .nullish()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed ? trimmed : null;
  });

/** The model may return a year as a number or as a numeric string. */
const nullableYear = z.preprocess((value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : null;
}, z.number().int().nullable());

const nullableYearText = z.preprocess(
  (value) =>
    typeof value === "number" && Number.isFinite(value)
      ? String(value)
      : value,
  nullableText,
);

const analysisSchema = z.object({
  element: z.string(),
  explanation: z.string(),
});

const symbolismSchema = z.object({
  symbol: z.string(),
  interpretation: z.string(),
});

const quizOptionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
});

const quizSchema = z.object({
  question: z.string().min(1),
  options: z.array(quizOptionSchema).min(2),
  correct_answer: z.string().min(1),
  explanation: nullableText,
});

/**
 * Shape of the JSON the model is asked to return. Anything the model omits is
 * defaulted, so a slightly incomplete response is still usable; the quiz is the
 * only part that must be present, because a lesson cannot be completed without
 * it.
 */
export const aiArtworkContentSchema = z.object({
  title: nullableText,
  artist: nullableText,
  artist_nationality: nullableText,
  artist_biography: nullableText,
  artist_birth_year: nullableYear,
  artist_death_year: nullableYear,
  year: nullableYearText,
  medium: nullableText,
  dimensions: nullableText,
  movement: nullableText,
  movement_description: nullableText,
  movement_start_year: nullableYear,
  movement_end_year: nullableYear,
  location: nullableText,
  description: nullableText,
  analysis: z.array(analysisSchema).default([]),
  symbolism: z.array(symbolismSchema).default([]),
  impact: nullableText,
  questions: z.array(z.string()).default([]),
  quiz: quizSchema,
});

export type AiArtworkContent = z.infer<typeof aiArtworkContentSchema>;
