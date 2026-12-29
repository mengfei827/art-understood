import { z } from "zod";

import { uuidSchema } from "./primitives";

export const LESSON_SECTION_TYPES = [
  "discover",
  "observe",
  "understand",
  "interact",
  "reflect",
] as const;

export const favoriteInputSchema = z.object({
  userId: uuidSchema,
  artworkId: uuidSchema,
});

export const progressInputSchema = z.object({
  userId: uuidSchema,
  lessonId: uuidSchema,
  lastSection: z.enum(LESSON_SECTION_TYPES).nullish(),
  isCompleted: z.boolean().optional(),
  score: z.number().int().min(0).max(100).nullish(),
});

export const quizAnswerSchema = z.object({
  questionId: uuidSchema,
  optionId: uuidSchema,
});

export const quizSubmissionSchema = z.object({
  userId: uuidSchema,
  lessonId: uuidSchema,
  answers: z
    .array(quizAnswerSchema)
    .min(1, "Answer at least one question")
    .max(20, "Too many answers"),
});

export const gradedAnswerSchema = z.object({
  questionId: uuidSchema,
  optionId: uuidSchema,
  isCorrect: z.boolean(),
});

/** A graded quiz result sent from the quiz page for a signed-in user. */
export const quizGradeSchema = z
  .object({
    score: z.number().int().min(0).max(100),
    questionsTotal: z.number().int().min(1),
    questionsCorrect: z.number().int().min(0),
    answers: z.array(gradedAnswerSchema).max(20),
  })
  .refine((value) => value.questionsCorrect <= value.questionsTotal, {
    message: "Correct answers cannot exceed the total",
    path: ["questionsCorrect"],
  });

export type FavoriteInput = z.infer<typeof favoriteInputSchema>;
export type ProgressInput = z.infer<typeof progressInputSchema>;
export type QuizAnswerInput = z.infer<typeof quizAnswerSchema>;
export type QuizSubmissionInput = z.infer<typeof quizSubmissionSchema>;
export type QuizGradeInput = z.infer<typeof quizGradeSchema>;
