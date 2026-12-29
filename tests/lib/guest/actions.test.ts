import { beforeEach, describe, expect, it, vi } from "vitest";

import { migrateGuestProgressAction } from "@/lib/guest/actions";

const mocks = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  createClient: vi.fn(async () => ({ client: true })),
  migrate: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getCurrentUser: mocks.getCurrentUser,
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: mocks.createClient,
}));
vi.mock("@/services/progress-migration", () => ({
  migrateGuestProgress: mocks.migrate,
}));

const lessonId = "9f6c1e2a-3b7d-4c8e-9f10-2a3b4c5d6e7f";

const entry = {
  lessonId,
  lessonTitle: "Learn about Mona Lisa",
  lastSection: "reflect" as const,
  isCompleted: true,
  score: 67,
  questionsCorrect: 2,
  questionsTotal: 3,
  updatedAt: "2026-12-29T10:00:00.000Z",
};

const store = { version: 1, entries: [entry] };

beforeEach(() => {
  mocks.getCurrentUser.mockReset();
  mocks.createClient.mockClear();
  mocks.migrate.mockReset();
});

describe("migrateGuestProgressAction", () => {
  it("rejects a malformed payload without looking at the session", async () => {
    const result = await migrateGuestProgressAction({
      version: 1,
      entries: [{}],
    });

    expect(result).toEqual({
      status: "error",
      message: "Invalid guest progress data",
    });
    expect(mocks.getCurrentUser).not.toHaveBeenCalled();
  });

  it("skips an empty store", async () => {
    const result = await migrateGuestProgressAction({
      version: 1,
      entries: [],
    });

    expect(result).toEqual({ status: "skipped" });
    expect(mocks.migrate).not.toHaveBeenCalled();
  });

  it("reports when no user is signed in", async () => {
    mocks.getCurrentUser.mockResolvedValue(null);

    const result = await migrateGuestProgressAction(store);

    expect(result).toEqual({ status: "unauthenticated" });
    expect(mocks.migrate).not.toHaveBeenCalled();
  });

  it("migrates the entries for the signed-in user", async () => {
    mocks.getCurrentUser.mockResolvedValue({ id: "user-1" });
    mocks.migrate.mockResolvedValue({
      ok: true,
      data: { migratedLessonIds: [lessonId] },
    });

    const result = await migrateGuestProgressAction(store);

    expect(result).toEqual({
      status: "migrated",
      migratedLessonIds: [lessonId],
    });
    expect(mocks.migrate).toHaveBeenCalledWith({ client: true }, "user-1", [
      entry,
    ]);
  });

  it("surfaces a migration error", async () => {
    mocks.getCurrentUser.mockResolvedValue({ id: "user-1" });
    mocks.migrate.mockResolvedValue({ ok: false, error: "permission denied" });

    const result = await migrateGuestProgressAction(store);

    expect(result).toEqual({ status: "error", message: "permission denied" });
  });
});
