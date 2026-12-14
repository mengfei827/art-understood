import { err, ok, type Result } from "@/lib/result";
import type { LessonQuizQuestion, QuizAttempt } from "@/types/domain";

import type { SupabaseClientInstance } from "./artworks";

export type QuizAnswer = {
  questionId: string;
  optionId: string;
};

export type GradedAnswer = QuizAnswer & { isCorrect: boolean };

export type QuizGrade = {
  score: number;
  questionsTotal: number;
  questionsCorrect: number;
  answers: GradedAnswer[];
};

const QUIZ_COLUMNS = `
  id, question, explanation, sort_order,
  quiz_options ( id, option_text, is_correct, sort_order )
`;

/**
 * Score a set of answers against the quiz.
 *
 * Pure and synchronous: the same function is used by the quiz page, by the
 * completion screen, and by the tests. Unanswered questions count as wrong,
 * and answers for questions that are not part of the lesson are ignored.
 */
export function gradeQuiz(
  questions: LessonQuizQuestion[],
  answers: QuizAnswer[],
): QuizGrade {
  const questionsById = new Map(questions.map((q) => [q.id, q]));

  const graded = answers.flatMap((answer) => {
    const question = questionsById.get(answer.questionId);

    if (!question) {
      return [];
    }

    const option = question.options.find(
      (candidate) => candidate.id === answer.optionId,
    );

    return [{ ...answer, isCorrect: option?.isCorrect === true }];
  });

  const questionsCorrect = graded.filter((answer) => answer.isCorrect).length;
  const questionsTotal = questions.length;

  return {
    score:
      questionsTotal === 0
        ? 0
        : Math.round((questionsCorrect / questionsTotal) * 100),
    questionsTotal,
    questionsCorrect,
    answers: graded,
  };
}

/** The quiz for a lesson, ordered for display. */
export async function getQuizForLesson(
  client: SupabaseClientInstance,
  lessonId: string,
): Promise<Result<LessonQuizQuestion[]>> {
  const { data, error } = await client
    .from("quiz_questions")
    .select(QUIZ_COLUMNS)
    .eq("lesson_id", lessonId)
    .order("sort_order", { ascending: true });

  if (error) {
    return err(error.message);
  }

  return ok(
    (data ?? []).map((question) => ({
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
  );
}

export type SaveQuizAttemptInput = {
  userId: string;
  lessonId: string;
  grade: QuizGrade;
};

/** Persist a completed quiz attempt for a signed-in user. */
export async function saveQuizAttempt(
  client: SupabaseClientInstance,
  input: SaveQuizAttemptInput,
): Promise<Result<QuizAttempt>> {
  const { userId, lessonId, grade } = input;

  if (!userId || !lessonId) {
    return err("A user and a lesson are required");
  }

  const { data, error } = await client
    .from("quiz_attempts")
    .insert({
      user_id: userId,
      lesson_id: lessonId,
      score: grade.score,
      questions_total: grade.questionsTotal,
      questions_correct: grade.questionsCorrect,
      answers: grade.answers,
    })
    .select()
    .single();

  if (error) {
    return err(error.message);
  }

  return ok(data);
}

/** A user's quiz history, most recent first. */
export async function listQuizAttempts(
  client: SupabaseClientInstance,
  userId: string,
): Promise<Result<QuizAttempt[]>> {
  const { data, error } = await client
    .from("quiz_attempts")
    .select("*")
    .eq("user_id", userId)
    .order("completed_at", { ascending: false });

  if (error) {
    return err(error.message);
  }

  return ok(data ?? []);
}
