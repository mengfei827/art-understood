import { describe, expect, it } from "vitest";

import {
  getLessonProgress,
  getProgressForUser,
  markLessonComplete,
  saveProgress,
} from "@/services/progress";

import { callsTo, createFakeClient } from "../lib/fake-supabase";

const userId = "9f6c1e2a-3b7d-4c8e-9f10-2a3b4c5d6e7f";
const lessonId = "1b2c3d4e-5f60-4a7b-8c9d-0e1f2a3b4c5d";

const progressRow = {
  id: "progress-1",
  lesson_id: lessonId,
  is_completed: true,
  score: 66,
  last_section: "reflect",
  completed_at: "2026-12-11T10:00:00.000Z",
  updated_at: "2026-12-11T10:00:00.000Z",
  lessons: { id: lessonId, title: "Mona Lisa", slug: "mona-lisa-introduction" },
};

describe("getProgressForUser", () => {
  it("maps records with their lesson", async () => {
    const { client, calls } = createFakeClient({
      data: [progressRow],
      error: null,
    });

    const result = await getProgressForUser(client, userId);

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data[0]).toMatchObject({
      lessonId,
      isCompleted: true,
      score: 66,
      lesson: { title: "Mona Lisa" },
    });
    expect(callsTo(calls, "eq")).toEqual([["user_id", userId]]);
  });
});

describe("getLessonProgress", () => {
  it("returns null when the user has not started", async () => {
    const { client } = createFakeClient({ data: null, error: null });

    const result = await getLessonProgress(client, userId, lessonId);

    expect(result).toEqual({ ok: true, data: null });
  });
});

describe("saveProgress", () => {
  it("only sends the fields the caller set", async () => {
    const { client, calls } = createFakeClient({
      data: progressRow,
      error: null,
    });

    const result = await saveProgress(client, {
      userId,
      lessonId,
      lastSection: "observe",
    });

    if (!result.ok) {
      throw new Error(result.error);
    }

    const [payload] = callsTo(calls, "upsert")[0] as [Record<string, unknown>];

    expect(payload).toMatchObject({
      user_id: userId,
      lesson_id: lessonId,
      last_section: "observe",
    });
    expect(payload).not.toHaveProperty("is_completed");
    expect(payload).not.toHaveProperty("completed_at");
    expect(typeof payload.updated_at).toBe("string");
  });

  it("rejects an unknown section name", async () => {
    const { client, calls } = createFakeClient({ data: null, error: null });

    const result = await saveProgress(client, {
      userId,
      lessonId,
      lastSection: "nonsense",
    });

    expect(result.ok).toBe(false);
    expect(calls).toEqual([]);
  });

  it("rejects an out-of-range score", async () => {
    const { client } = createFakeClient({ data: null, error: null });

    const result = await saveProgress(client, {
      userId,
      lessonId,
      score: 140,
    });

    expect(result.ok).toBe(false);
  });
});

describe("markLessonComplete", () => {
  it("sets completion and a completion timestamp", async () => {
    const { client, calls } = createFakeClient({
      data: progressRow,
      error: null,
    });

    const result = await markLessonComplete(client, {
      userId,
      lessonId,
      score: 66,
    });

    if (!result.ok) {
      throw new Error(result.error);
    }

    const [payload] = callsTo(calls, "upsert")[0] as [Record<string, unknown>];

    expect(payload).toMatchObject({
      is_completed: true,
      score: 66,
    });
    expect(typeof payload.completed_at).toBe("string");
  });

  it("tolerates a non-object argument", async () => {
    const { client } = createFakeClient({ data: null, error: null });

    const result = await markLessonComplete(client, null);

    expect(result.ok).toBe(false);
  });
});
