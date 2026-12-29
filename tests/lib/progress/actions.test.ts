import { beforeEach, describe, expect, it, vi } from "vitest";

import { recordLessonCompletionAction } from "@/lib/progress/actions";

const mocks = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  createClient: vi.fn(async () => ({ client: true })),
  saveQuizAttempt: vi.fn(),
  markLessonComplete: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({ getCurrentUser: mocks.getCurrentUser }));
vi.mock("@/lib/supabase/server", () => ({ createClient: mocks.createClient }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/services/quiz", () => ({
  saveQuizAttempt: mocks.saveQuizAttempt,
}));
vi.mock("@/services/progress", () => ({
  markLessonComplete: mocks.markLessonComplete,
}));

const lessonId = "9f6c1e2a-3b7d-4c8e-9f10-2a3b4c5d6e7f";
const questionId = "1b2c3d4e-5f60-4a7b-8c9d-0e1f2a3b4c5d";
const optionId = "11111111-2222-4333-8444-555555555555";

const payload = {
  lessonId,
  grade: {
    score: 67,
    questionsTotal: 3,
    questionsCorrect: 2,
    answers: [{ questionId, optionId, isCorrect: true }],
  },
};

beforeEach(() => {
  mocks.getCurrentUser.mockReset();
  mocks.saveQuizAttempt.mockReset();
  mocks.markLessonComplete.mockReset();
  mocks.revalidatePath.mockReset();
});

describe("recordLessonCompletionAction", () => {
  it("rejects an inconsistent grade before touching the session", async () => {
    const result = await recordLessonCompletionAction({
      lessonId,
      grade: { ...payload.grade, questionsCorrect: 4 },
    });

    expect(result).toEqual({ ok: false, error: "Invalid quiz result" });
    expect(mocks.getCurrentUser).not.toHaveBeenCalled();
  });

  it("asks guests to log in", async () => {
    mocks.getCurrentUser.mockResolvedValue(null);

    const result = await recordLessonCompletionAction(payload);

    expect(result).toEqual({
      ok: false,
      error: "Log in to save your progress.",
    });
    expect(mocks.saveQuizAttempt).not.toHaveBeenCalled();
  });

  it("saves the quiz attempt and completes the lesson", async () => {
    mocks.getCurrentUser.mockResolvedValue({ id: "user-1" });
    mocks.saveQuizAttempt.mockResolvedValue({ ok: true, data: {} });
    mocks.markLessonComplete.mockResolvedValue({ ok: true, data: {} });

    const result = await recordLessonCompletionAction(payload);

    expect(result).toEqual({ ok: true });
    expect(mocks.saveQuizAttempt).toHaveBeenCalledWith(
      { client: true },
      { userId: "user-1", lessonId, grade: payload.grade },
    );
    expect(mocks.markLessonComplete).toHaveBeenCalledWith(
      { client: true },
      { userId: "user-1", lessonId, score: 67 },
    );
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/learning");
  });

  it("stops when the quiz attempt cannot be saved", async () => {
    mocks.getCurrentUser.mockResolvedValue({ id: "user-1" });
    mocks.saveQuizAttempt.mockResolvedValue({
      ok: false,
      error: "new row violates row-level security policy",
    });

    const result = await recordLessonCompletionAction(payload);

    expect(result).toEqual({
      ok: false,
      error: "new row violates row-level security policy",
    });
    expect(mocks.markLessonComplete).not.toHaveBeenCalled();
  });

  it("reports a progress save failure", async () => {
    mocks.getCurrentUser.mockResolvedValue({ id: "user-1" });
    mocks.saveQuizAttempt.mockResolvedValue({ ok: true, data: {} });
    mocks.markLessonComplete.mockResolvedValue({
      ok: false,
      error: "permission denied for table user_progress",
    });

    const result = await recordLessonCompletionAction(payload);

    expect(result).toEqual({
      ok: false,
      error: "permission denied for table user_progress",
    });
  });
});
