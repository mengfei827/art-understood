import { describe, expect, it } from "vitest";

import {
  lessonScoreMessage,
  lessonSectionPath,
  parseQuizResult,
  sectionsOfType,
} from "@/lib/lesson";
import type { LessonBundle } from "@/types/domain";

const lesson = {
  id: "lesson-1",
  title: "Learn about Mona Lisa",
  slug: "mona-lisa-introduction",
  introduction: "A calm portrait.",
  significance: "It changed portraiture.",
  estimatedMinutes: 5,
  difficulty: "beginner",
  artwork: null,
  steps: [
    { id: "s-1", type: "discover", title: "Discover", content: "Start here." },
    { id: "s-2", type: "understand", title: "Context", content: "Florence." },
    { id: "s-3", type: "understand", title: "Later", content: "Later still." },
    {
      id: "s-4",
      type: "reflect",
      title: "Reflect",
      content: "What did you see?",
    },
  ],
  observations: [],
  questions: [],
} satisfies LessonBundle;

describe("sectionsOfType", () => {
  it("returns every section of that type, in order", () => {
    expect(sectionsOfType(lesson, "understand").map((s) => s.id)).toEqual([
      "s-2",
      "s-3",
    ]);
  });

  it("returns an empty array when the lesson has no such section", () => {
    expect(sectionsOfType(lesson, "observe")).toEqual([]);
  });
});

describe("parseQuizResult", () => {
  it("parses a valid result", () => {
    expect(parseQuizResult({ score: "67", correct: "2", total: "3" })).toEqual({
      score: 67,
      correct: 2,
      total: 3,
    });
  });

  it("returns null when a parameter is missing", () => {
    expect(parseQuizResult({ score: "67", correct: "2" })).toBeNull();
    expect(parseQuizResult({})).toBeNull();
  });

  it("treats empty strings as missing", () => {
    expect(parseQuizResult({ score: "", correct: "", total: "" })).toBeNull();
  });

  it("rejects an impossible score", () => {
    expect(
      parseQuizResult({ score: "101", correct: "1", total: "3" }),
    ).toBeNull();
    expect(
      parseQuizResult({ score: "-1", correct: "1", total: "3" }),
    ).toBeNull();
  });

  it("rejects more correct answers than questions", () => {
    expect(
      parseQuizResult({ score: "100", correct: "4", total: "3" }),
    ).toBeNull();
  });

  it("rejects a zero-question quiz", () => {
    expect(
      parseQuizResult({ score: "0", correct: "0", total: "0" }),
    ).toBeNull();
  });

  it("rejects non-numeric values", () => {
    expect(
      parseQuizResult({ score: "high", correct: "1", total: "3" }),
    ).toBeNull();
  });
});

describe("lessonScoreMessage", () => {
  it("celebrates a perfect score", () => {
    expect(lessonScoreMessage(100)).toMatch(/Perfect score/);
  });

  it("encourages a mid-range score", () => {
    expect(lessonScoreMessage(70)).toMatch(/Nicely done/);
    expect(lessonScoreMessage(40)).toMatch(/A good start/);
  });

  it("encourages another attempt for a low score", () => {
    expect(lessonScoreMessage(0)).toMatch(/Art takes practice/);
  });
});

describe("lessonSectionPath", () => {
  it("maps stored section names to lesson pages", () => {
    expect(lessonSectionPath("lesson-1", "discover")).toBe(
      "/lessons/lesson-1/intro",
    );
    expect(lessonSectionPath("lesson-1", "understand")).toBe(
      "/lessons/lesson-1/understand",
    );
    expect(lessonSectionPath("lesson-1", "reflect", true)).toBe(
      "/lessons/lesson-1/complete",
    );
  });

  it("falls back to the introduction for a missing or unknown section", () => {
    expect(lessonSectionPath("lesson-1", null)).toBe("/lessons/lesson-1/intro");
    expect(lessonSectionPath("lesson-1", "nonsense")).toBe(
      "/lessons/lesson-1/intro",
    );
  });
});
