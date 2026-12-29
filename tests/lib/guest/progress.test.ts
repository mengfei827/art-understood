import { describe, expect, it } from "vitest";

import {
  emptyGuestProgress,
  guestProgressEntrySchema,
  guestProgressStoreSchema,
  mergeGuestProgressEntries,
  sectionIndex,
  upsertGuestProgress,
  type GuestProgressEntry,
} from "@/lib/guest/progress";

const lessonId = "9f6c1e2a-3b7d-4c8e-9f10-2a3b4c5d6e7f";

const baseEntry: GuestProgressEntry = {
  lessonId,
  lessonTitle: "Learn about Mona Lisa",
  lastSection: "observe",
  isCompleted: false,
  score: null,
  questionsCorrect: null,
  questionsTotal: null,
  updatedAt: "2026-12-29T10:00:00.000Z",
};

describe("guest progress schema", () => {
  it("accepts a valid entry", () => {
    expect(guestProgressEntrySchema.safeParse(baseEntry).success).toBe(true);
  });

  it("rejects an unknown section", () => {
    expect(
      guestProgressEntrySchema.safeParse({ ...baseEntry, lastSection: "quiz" })
        .success,
    ).toBe(false);
  });

  it("rejects a store with an unsupported version", () => {
    expect(
      guestProgressStoreSchema.safeParse({
        version: 2,
        entries: [baseEntry],
      }).success,
    ).toBe(false);
  });
});

describe("sectionIndex", () => {
  it("orders sections as a learner walks through them", () => {
    expect(sectionIndex("discover")).toBe(0);
    expect(sectionIndex("reflect")).toBe(4);
    expect(sectionIndex("understand")).toBeGreaterThan(sectionIndex("observe"));
  });
});

describe("mergeGuestProgressEntries", () => {
  it("keeps the furthest section even if an older section is visited again", () => {
    const merged = mergeGuestProgressEntries(
      { ...baseEntry, lastSection: "understand" },
      {
        ...baseEntry,
        lastSection: "observe",
        updatedAt: "2026-12-29T11:00:00.000Z",
      },
    );

    expect(merged.lastSection).toBe("understand");
  });

  it("makes completion stick", () => {
    const merged = mergeGuestProgressEntries(
      {
        ...baseEntry,
        lastSection: "reflect",
        isCompleted: true,
        score: 80,
        questionsCorrect: 4,
        questionsTotal: 5,
      },
      { ...baseEntry, lastSection: "observe", isCompleted: false, score: null },
    );

    expect(merged.isCompleted).toBe(true);
    expect(merged.score).toBe(80);
  });

  it("keeps the better quiz result when both entries have one", () => {
    const merged = mergeGuestProgressEntries(
      {
        ...baseEntry,
        isCompleted: true,
        score: 60,
        questionsCorrect: 3,
        questionsTotal: 5,
      },
      {
        ...baseEntry,
        isCompleted: true,
        score: 80,
        questionsCorrect: 4,
        questionsTotal: 5,
      },
    );

    expect(merged).toMatchObject({
      score: 80,
      questionsCorrect: 4,
      questionsTotal: 5,
    });
  });

  it("adopts the incoming result when the existing entry was not completed", () => {
    const merged = mergeGuestProgressEntries(baseEntry, {
      ...baseEntry,
      isCompleted: true,
      score: 50,
      questionsCorrect: 1,
      questionsTotal: 2,
    });

    expect(merged).toMatchObject({
      isCompleted: true,
      score: 50,
      questionsCorrect: 1,
      questionsTotal: 2,
    });
  });

  it("keeps the later timestamp", () => {
    const merged = mergeGuestProgressEntries(
      { ...baseEntry, updatedAt: "2026-12-29T10:00:00.000Z" },
      { ...baseEntry, updatedAt: "2026-12-29T12:00:00.000Z" },
    );

    expect(merged.updatedAt).toBe("2026-12-29T12:00:00.000Z");
  });

  it("returns the incoming entry when there is no existing one", () => {
    expect(mergeGuestProgressEntries(null, baseEntry)).toEqual(baseEntry);
  });
});

describe("upsertGuestProgress", () => {
  it("replaces the entry for the same lesson and orders newest first", () => {
    const otherLesson = {
      ...baseEntry,
      lessonId: "1b2c3d4e-5f60-4a7b-8c9d-0e1f2a3b4c5d",
      lessonTitle: "Learn about The Scream",
      updatedAt: "2026-12-29T09:00:00.000Z",
    };

    let store = upsertGuestProgress(emptyGuestProgress(), baseEntry);
    store = upsertGuestProgress(store, otherLesson);
    store = upsertGuestProgress(store, {
      ...baseEntry,
      lastSection: "understand",
      updatedAt: "2026-12-29T13:00:00.000Z",
    });

    expect(store.entries).toHaveLength(2);
    expect(store.entries.map((entry) => entry.lessonId)).toEqual([
      baseEntry.lessonId,
      otherLesson.lessonId,
    ]);
    expect(store.entries[0].lastSection).toBe("understand");
  });
});
