import { describe, expect, it } from "vitest";

import {
  clearGuestProgress,
  readGuestProgress,
  readGuestProgressEntry,
  recordGuestCompletion,
  recordGuestSection,
  writeGuestProgress,
  type GuestStorage,
} from "@/lib/guest/storage";
import {
  GUEST_PROGRESS_STORAGE_KEY,
  guestProgressStoreSchema,
} from "@/lib/guest/progress";

const lessonId = "9f6c1e2a-3b7d-4c8e-9f10-2a3b4c5d6e7f";

function createMemoryStorage(): GuestStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();

  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
    removeItem: (key) => {
      data.delete(key);
    },
  };
}

describe("readGuestProgress", () => {
  it("returns an empty store when nothing is stored", () => {
    expect(readGuestProgress(createMemoryStorage())).toEqual({
      version: 1,
      entries: [],
    });
  });

  it("returns an empty store for corrupt data", () => {
    const storage = createMemoryStorage();
    storage.setItem(GUEST_PROGRESS_STORAGE_KEY, "{not json");

    expect(readGuestProgress(storage).entries).toEqual([]);
  });

  it("returns an empty store for a different version", () => {
    const storage = createMemoryStorage();
    storage.setItem(
      GUEST_PROGRESS_STORAGE_KEY,
      JSON.stringify({ version: 99, entries: [] }),
    );

    expect(readGuestProgress(storage).entries).toEqual([]);
  });
});

describe("recordGuestSection", () => {
  it("stores the section reached for a lesson", () => {
    const storage = createMemoryStorage();

    const store = recordGuestSection(storage, {
      lessonId,
      lessonTitle: "Learn about Mona Lisa",
      section: "observe",
    });

    expect(store.entries).toHaveLength(1);
    expect(store.entries[0]).toMatchObject({
      lessonId,
      lessonTitle: "Learn about Mona Lisa",
      lastSection: "observe",
      isCompleted: false,
    });
    expect(readGuestProgressEntry(storage, lessonId)?.lastSection).toBe(
      "observe",
    );
  });

  it("does not move backwards or lose completion", () => {
    const storage = createMemoryStorage();

    recordGuestCompletion(storage, {
      lessonId,
      lessonTitle: "Learn about Mona Lisa",
      score: 67,
      questionsCorrect: 2,
      questionsTotal: 3,
    });

    const after = recordGuestSection(storage, {
      lessonId,
      lessonTitle: "Learn about Mona Lisa",
      section: "understand",
    });

    expect(after.entries[0]).toMatchObject({
      lastSection: "reflect",
      isCompleted: true,
      score: 67,
    });
  });
});

describe("recordGuestCompletion", () => {
  it("marks the lesson complete and keeps the best score", () => {
    const storage = createMemoryStorage();

    recordGuestCompletion(storage, {
      lessonId,
      lessonTitle: "Learn about Mona Lisa",
      score: 50,
      questionsCorrect: 1,
      questionsTotal: 2,
    });

    const store = recordGuestCompletion(storage, {
      lessonId,
      lessonTitle: "Learn about Mona Lisa",
      score: 80,
      questionsCorrect: 4,
      questionsTotal: 5,
    });

    expect(store.entries[0]).toMatchObject({
      isCompleted: true,
      score: 80,
      questionsCorrect: 4,
      questionsTotal: 5,
    });
  });
});

describe("writeGuestProgress and clearGuestProgress", () => {
  it("round-trips through storage and parse validation", () => {
    const storage = createMemoryStorage();

    recordGuestSection(storage, {
      lessonId,
      lessonTitle: "Learn about Mona Lisa",
      section: "discover",
    });

    const raw = storage.getItem(GUEST_PROGRESS_STORAGE_KEY);
    const parsed = guestProgressStoreSchema.safeParse(JSON.parse(raw ?? ""));

    expect(parsed.success).toBe(true);
  });

  it("removes the stored progress", () => {
    const storage = createMemoryStorage();
    recordGuestSection(storage, {
      lessonId,
      lessonTitle: "Learn about Mona Lisa",
      section: "discover",
    });

    clearGuestProgress(storage);

    expect(storage.getItem(GUEST_PROGRESS_STORAGE_KEY)).toBeNull();
    expect(readGuestProgress(storage).entries).toEqual([]);
  });

  it("swallows storage failures", () => {
    const storage: GuestStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };

    expect(() =>
      writeGuestProgress(storage, { version: 1, entries: [] }),
    ).not.toThrow();
    expect(() => clearGuestProgress(storage)).not.toThrow();
  });
});
