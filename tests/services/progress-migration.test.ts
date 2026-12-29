import { describe, expect, it } from "vitest";

import type { GuestProgressEntry } from "@/lib/guest/progress";
import {
  mergeGuestProgressIntoServer,
  migrateGuestProgress,
} from "@/services/progress-migration";

import { callsOn, createScriptedClient } from "../lib/scripted-supabase";

const lessonId = "9f6c1e2a-3b7d-4c8e-9f10-2a3b4c5d6e7f";
const userId = "1b2c3d4e-5f60-4a7b-8c9d-0e1f2a3b4c5d";

const guestEntry: GuestProgressEntry = {
  lessonId,
  lessonTitle: "Learn about Mona Lisa",
  lastSection: "reflect",
  isCompleted: true,
  score: 67,
  questionsCorrect: 2,
  questionsTotal: 3,
  updatedAt: "2026-12-29T10:00:00.000Z",
};

describe("mergeGuestProgressIntoServer", () => {
  it("copies guest progress into an empty account", () => {
    expect(mergeGuestProgressIntoServer(null, guestEntry)).toEqual({
      isCompleted: true,
      lastSection: "reflect",
      score: 67,
    });
  });

  it("does not downgrade a completed server row", () => {
    const merged = mergeGuestProgressIntoServer(
      { is_completed: true, last_section: "reflect", score: 80 },
      {
        ...guestEntry,
        isCompleted: false,
        score: null,
        lastSection: "observe",
      },
    );

    expect(merged).toEqual({
      isCompleted: true,
      lastSection: "reflect",
      score: 80,
    });
  });

  it("keeps the higher score when both sides completed the lesson", () => {
    const merged = mergeGuestProgressIntoServer(
      { is_completed: true, last_section: "reflect", score: 90 },
      { ...guestEntry, score: 60 },
    );

    expect(merged.score).toBe(90);
  });

  it("takes the guest score when the server has no score", () => {
    const merged = mergeGuestProgressIntoServer(
      { is_completed: false, last_section: "understand", score: null },
      guestEntry,
    );

    expect(merged).toEqual({
      isCompleted: true,
      lastSection: "reflect",
      score: 67,
    });
  });

  it("keeps the further server section", () => {
    const merged = mergeGuestProgressIntoServer(
      { is_completed: false, last_section: "reflect", score: null },
      {
        ...guestEntry,
        isCompleted: false,
        score: null,
        lastSection: "observe",
      },
    );

    expect(merged.lastSection).toBe("reflect");
  });

  it("ignores an unknown server section", () => {
    const merged = mergeGuestProgressIntoServer(
      { is_completed: false, last_section: "nonsense", score: null },
      {
        ...guestEntry,
        isCompleted: false,
        score: null,
        lastSection: "observe",
      },
    );

    expect(merged.lastSection).toBe("observe");
  });
});

describe("migrateGuestProgress", () => {
  it("reads, merges, and upserts one row per lesson", async () => {
    const client = createScriptedClient({
      user_progress: [
        { data: null, error: null },
        { data: { id: "progress-1" }, error: null },
      ],
    });

    const result = await migrateGuestProgress(client.client, userId, [
      guestEntry,
    ]);

    expect(result).toEqual({
      ok: true,
      data: { migratedLessonIds: [lessonId] },
    });

    expect(
      callsOn(client.calls, "user_progress", "eq").map((call) => call.args),
    ).toEqual([
      ["user_id", userId],
      ["lesson_id", lessonId],
    ]);

    const [payload] = callsOn(client.calls, "user_progress", "upsert")[0]
      .args as [Record<string, unknown>, unknown];

    expect(payload).toMatchObject({
      user_id: userId,
      lesson_id: lessonId,
      last_section: "reflect",
      is_completed: true,
      score: 67,
    });
  });

  it("keeps a higher server score", async () => {
    const client = createScriptedClient({
      user_progress: [
        {
          data: { is_completed: true, last_section: "reflect", score: 90 },
          error: null,
        },
        { data: { id: "progress-1" }, error: null },
      ],
    });

    await migrateGuestProgress(client.client, userId, [guestEntry]);

    const [payload] = callsOn(client.calls, "user_progress", "upsert")[0]
      .args as [Record<string, unknown>, unknown];

    expect(payload.score).toBe(90);
  });

  it("stops and reports a read error", async () => {
    const client = createScriptedClient({
      user_progress: [{ data: null, error: { message: "permission denied" } }],
    });

    const result = await migrateGuestProgress(client.client, userId, [
      guestEntry,
    ]);

    expect(result).toEqual({ ok: false, error: "permission denied" });
    expect(callsOn(client.calls, "user_progress", "upsert")).toEqual([]);
  });

  it("stops and reports a write error", async () => {
    const client = createScriptedClient({
      user_progress: [
        { data: null, error: null },
        { data: null, error: { message: "violates constraint" } },
      ],
    });

    const result = await migrateGuestProgress(client.client, userId, [
      guestEntry,
    ]);

    expect(result).toEqual({ ok: false, error: "violates constraint" });
  });

  it("returns every migrated lesson id", async () => {
    const second = {
      ...guestEntry,
      lessonId: "11111111-2222-4333-8444-555555555555",
      lessonTitle: "Learn about The Scream",
    };

    const client = createScriptedClient({
      user_progress: [
        { data: null, error: null },
        { data: { id: "p-1" }, error: null },
        { data: null, error: null },
        { data: { id: "p-2" }, error: null },
      ],
    });

    const result = await migrateGuestProgress(client.client, userId, [
      guestEntry,
      second,
    ]);

    expect(result).toEqual({
      ok: true,
      data: { migratedLessonIds: [lessonId, second.lessonId] },
    });
  });
});
