import { describe, expect, it } from "vitest";

import { lessonSectionHref, resumeHref } from "@/lib/guest/routes";

const lessonId = "9f6c1e2a-3b7d-4c8e-9f10-2a3b4c5d6e7f";

const entry = {
  lessonId,
  lessonTitle: "Learn about Mona Lisa",
  lastSection: "observe" as const,
  isCompleted: false,
  score: null,
  questionsCorrect: null,
  questionsTotal: null,
  updatedAt: "2026-12-29T10:00:00.000Z",
};

describe("lessonSectionHref", () => {
  it("maps every section to its lesson page", () => {
    expect(lessonSectionHref(lessonId, "discover")).toBe(
      `/lessons/${lessonId}/intro`,
    );
    expect(lessonSectionHref(lessonId, "observe")).toBe(
      `/lessons/${lessonId}/observe`,
    );
    expect(lessonSectionHref(lessonId, "understand")).toBe(
      `/lessons/${lessonId}/understand`,
    );
    expect(lessonSectionHref(lessonId, "interact")).toBe(
      `/lessons/${lessonId}/quiz`,
    );
    expect(lessonSectionHref(lessonId, "reflect")).toBe(
      `/lessons/${lessonId}/complete`,
    );
  });
});

describe("resumeHref", () => {
  it("resumes at the last section reached", () => {
    expect(resumeHref(entry)).toBe(`/lessons/${lessonId}/observe`);
  });

  it("goes to the completion page for a completed lesson", () => {
    expect(resumeHref({ ...entry, isCompleted: true })).toBe(
      `/lessons/${lessonId}/complete`,
    );
  });
});
