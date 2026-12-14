import { describe, expect, it } from "vitest";

import {
  getQuizForLesson,
  gradeQuiz,
  listQuizAttempts,
  saveQuizAttempt,
} from "@/services/quiz";
import type { LessonQuizQuestion } from "@/types/domain";

import { callsTo, createFakeClient } from "../lib/fake-supabase";

const questions: LessonQuizQuestion[] = [
  {
    id: "q-1",
    question: "Who painted the Mona Lisa?",
    explanation: "Leonardo.",
    options: [
      { id: "o-1", text: "Leonardo da Vinci", isCorrect: true },
      { id: "o-2", text: "Michelangelo", isCorrect: false },
    ],
  },
  {
    id: "q-2",
    question: "Where is it displayed?",
    explanation: "The Louvre.",
    options: [
      { id: "o-3", text: "The Louvre", isCorrect: true },
      { id: "o-4", text: "The Prado", isCorrect: false },
    ],
  },
];

describe("gradeQuiz", () => {
  it("scores a perfect attempt", () => {
    const grade = gradeQuiz(questions, [
      { questionId: "q-1", optionId: "o-1" },
      { questionId: "q-2", optionId: "o-3" },
    ]);

    expect(grade).toMatchObject({
      score: 100,
      questionsTotal: 2,
      questionsCorrect: 2,
    });
  });

  it("scores a partly correct attempt and rounds the percentage", () => {
    const grade = gradeQuiz(questions, [
      { questionId: "q-1", optionId: "o-1" },
      { questionId: "q-2", optionId: "o-4" },
    ]);

    expect(grade.score).toBe(50);
    expect(grade.questionsCorrect).toBe(1);
    expect(grade.answers).toEqual([
      { questionId: "q-1", optionId: "o-1", isCorrect: true },
      { questionId: "q-2", optionId: "o-4", isCorrect: false },
    ]);
  });

  it("counts an unanswered question as wrong", () => {
    const grade = gradeQuiz(questions, [
      { questionId: "q-1", optionId: "o-1" },
    ]);

    expect(grade.score).toBe(50);
    expect(grade.questionsTotal).toBe(2);
    expect(grade.questionsCorrect).toBe(1);
  });

  it("rounds to the nearest whole percentage", () => {
    const threeQuestions: LessonQuizQuestion[] = [
      ...questions,
      { ...questions[0], id: "q-3" },
    ];

    const grade = gradeQuiz(threeQuestions, [
      { questionId: "q-1", optionId: "o-1" },
      { questionId: "q-2", optionId: "o-4" },
      { questionId: "q-3", optionId: "o-2" },
    ]);

    expect(grade.score).toBe(33);
  });

  it("ignores answers for questions outside the lesson", () => {
    const grade = gradeQuiz(questions, [
      { questionId: "q-1", optionId: "o-1" },
      { questionId: "q-unknown", optionId: "o-3" },
    ]);

    expect(grade.answers).toHaveLength(1);
    expect(grade.questionsTotal).toBe(2);
  });

  it("returns zero for a lesson without questions", () => {
    expect(gradeQuiz([], [])).toEqual({
      score: 0,
      questionsTotal: 0,
      questionsCorrect: 0,
      answers: [],
    });
  });
});

describe("getQuizForLesson", () => {
  it("maps options and sorts them by sort_order", async () => {
    const { client, calls } = createFakeClient({
      data: [
        {
          id: "q-1",
          question: "Who painted it?",
          explanation: "Leonardo.",
          sort_order: 1,
          quiz_options: [
            {
              id: "o-2",
              option_text: "Michelangelo",
              is_correct: false,
              sort_order: 2,
            },
            {
              id: "o-1",
              option_text: "Leonardo",
              is_correct: true,
              sort_order: 1,
            },
          ],
        },
      ],
      error: null,
    });

    const result = await getQuizForLesson(client, "lesson-1");

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data[0].options).toEqual([
      { id: "o-1", text: "Leonardo", isCorrect: true },
      { id: "o-2", text: "Michelangelo", isCorrect: false },
    ]);
    expect(callsTo(calls, "eq")).toEqual([["lesson_id", "lesson-1"]]);
  });
});

describe("saveQuizAttempt", () => {
  it("stores the graded attempt", async () => {
    const grade = gradeQuiz(questions, [
      { questionId: "q-1", optionId: "o-1" },
    ]);
    const { client, calls } = createFakeClient({
      data: { id: "attempt-1" },
      error: null,
    });

    const result = await saveQuizAttempt(client, {
      userId: "user-1",
      lessonId: "lesson-1",
      grade,
    });

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data).toEqual({ id: "attempt-1" });

    const [payload] = callsTo(calls, "insert")[0] as [Record<string, unknown>];
    expect(payload).toMatchObject({
      user_id: "user-1",
      lesson_id: "lesson-1",
      score: 50,
      questions_total: 2,
      questions_correct: 1,
    });
  });

  it("refuses to save without a user or lesson", async () => {
    const { client, calls } = createFakeClient({
      data: { id: "attempt-1" },
      error: null,
    });

    const result = await saveQuizAttempt(client, {
      userId: "",
      lessonId: "lesson-1",
      grade: gradeQuiz(questions, []),
    });

    expect(result).toEqual({
      ok: false,
      error: "A user and a lesson are required",
    });
    expect(calls).toEqual([]);
  });

  it("surfaces a database error", async () => {
    const { client } = createFakeClient({
      data: null,
      error: { message: "new row violates row-level security policy" },
    });

    const result = await saveQuizAttempt(client, {
      userId: "user-1",
      lessonId: "lesson-1",
      grade: gradeQuiz(questions, []),
    });

    expect(result.ok).toBe(false);
  });
});

describe("listQuizAttempts", () => {
  it("returns the user's attempts, newest first", async () => {
    const { client, calls } = createFakeClient({ data: [], error: null });

    const result = await listQuizAttempts(client, "user-1");

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data).toEqual([]);
    expect(callsTo(calls, "eq")).toEqual([["user_id", "user-1"]]);
    expect(callsTo(calls, "order")).toEqual([
      ["completed_at", { ascending: false }],
    ]);
  });
});
