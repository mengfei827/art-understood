import type { LessonBundle, LessonSectionType } from "@/types/domain";

/** All sections of a lesson that have the given step type, in order. */
export function sectionsOfType(lesson: LessonBundle, type: LessonSectionType) {
  return lesson.steps.filter((step) => step.type === type);
}

const SECTION_ROUTES: Record<string, string> = {
  discover: "intro",
  observe: "observe",
  understand: "understand",
  interact: "quiz",
  reflect: "complete",
};

/** Path to the lesson screen that shows a stored progress section. */
export function lessonSectionPath(
  lessonId: string,
  section: string | null | undefined,
  isCompleted = false,
): string {
  const route =
    (section ? SECTION_ROUTES[section] : undefined) ??
    (isCompleted ? "complete" : "intro");

  return `/lessons/${lessonId}/${route}`;
}

export type QuizResult = {
  score: number;
  correct: number;
  total: number;
};

/**
 * Read a quiz result from the completion page's query string.
 *
 * Returns null when the parameters are missing or inconsistent, so the page can
 * show a plain completion screen instead of a misleading score.
 */
export function parseQuizResult(params: {
  score?: string;
  correct?: string;
  total?: string;
}): QuizResult | null {
  const raw = [params.score, params.correct, params.total];

  if (raw.some((value) => value === undefined || value === "")) {
    return null;
  }

  const score = Number(params.score);
  const correct = Number(params.correct);
  const total = Number(params.total);

  if (!Number.isInteger(score) || score < 0 || score > 100) {
    return null;
  }

  if (!Number.isInteger(correct) || correct < 0) {
    return null;
  }

  if (!Number.isInteger(total) || total <= 0 || correct > total) {
    return null;
  }

  return { score, correct, total };
}

/** A short, encouraging message for a quiz score. */
export function lessonScoreMessage(score: number): string {
  if (score === 100) {
    return "Perfect score. You were looking closely.";
  }

  if (score >= 70) {
    return "Nicely done. You caught most of the details.";
  }

  if (score >= 40) {
    return "A good start. Run through the lesson again and look for what you missed.";
  }

  return "Art takes practice. Try the lesson once more and take your time with each detail.";
}
