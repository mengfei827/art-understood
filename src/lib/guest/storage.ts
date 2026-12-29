import {
  emptyGuestProgress,
  GUEST_PROGRESS_STORAGE_KEY,
  guestProgressStoreSchema,
  upsertGuestProgress,
  type GuestProgressEntry,
  type GuestProgressStore,
  type GuestSection,
} from "./progress";

/** The subset of the Web Storage API the guest progress needs. */
export type GuestStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** Browser localStorage, or null during server rendering or when blocked. */
export function getBrowserStorage(): GuestStorage | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Read the store, falling back to empty on corrupt or older data. */
export function readGuestProgress(storage: GuestStorage): GuestProgressStore {
  try {
    const raw = storage.getItem(GUEST_PROGRESS_STORAGE_KEY);

    if (!raw) {
      return emptyGuestProgress();
    }

    const parsed = guestProgressStoreSchema.safeParse(JSON.parse(raw));

    return parsed.success ? parsed.data : emptyGuestProgress();
  } catch {
    return emptyGuestProgress();
  }
}

export function writeGuestProgress(
  storage: GuestStorage,
  store: GuestProgressStore,
): void {
  try {
    storage.setItem(GUEST_PROGRESS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Storage may be full or blocked (private mode); the lesson still works.
  }
}

export function readGuestProgressEntry(
  storage: GuestStorage,
  lessonId: string,
): GuestProgressEntry | null {
  return (
    readGuestProgress(storage).entries.find(
      (entry) => entry.lessonId === lessonId,
    ) ?? null
  );
}

function findEntry(
  store: GuestProgressStore,
  lessonId: string,
): GuestProgressEntry | null {
  return store.entries.find((entry) => entry.lessonId === lessonId) ?? null;
}

/** Record that a guest reached a lesson section. */
export function recordGuestSection(
  storage: GuestStorage,
  input: { lessonId: string; lessonTitle: string; section: GuestSection },
): GuestProgressStore {
  const store = readGuestProgress(storage);
  const existing = findEntry(store, input.lessonId);

  const incoming: GuestProgressEntry = {
    lessonId: input.lessonId,
    lessonTitle: input.lessonTitle,
    lastSection: input.section,
    isCompleted: existing?.isCompleted ?? false,
    score: existing?.score ?? null,
    questionsCorrect: existing?.questionsCorrect ?? null,
    questionsTotal: existing?.questionsTotal ?? null,
    updatedAt: new Date().toISOString(),
  };

  const next = upsertGuestProgress(store, incoming);
  writeGuestProgress(storage, next);

  return next;
}

/** Record a completed lesson and its quiz result for a guest. */
export function recordGuestCompletion(
  storage: GuestStorage,
  input: {
    lessonId: string;
    lessonTitle: string;
    score: number;
    questionsCorrect: number;
    questionsTotal: number;
  },
): GuestProgressStore {
  const store = readGuestProgress(storage);

  const incoming: GuestProgressEntry = {
    lessonId: input.lessonId,
    lessonTitle: input.lessonTitle,
    lastSection: "reflect",
    isCompleted: true,
    score: input.score,
    questionsCorrect: input.questionsCorrect,
    questionsTotal: input.questionsTotal,
    updatedAt: new Date().toISOString(),
  };

  const next = upsertGuestProgress(store, incoming);
  writeGuestProgress(storage, next);

  return next;
}

/** Remove the stored guest progress, after it has been persisted elsewhere. */
export function clearGuestProgress(storage: GuestStorage): void {
  try {
    storage.removeItem(GUEST_PROGRESS_STORAGE_KEY);
  } catch {
    // Nothing else to do; a leftover key is harmless and retried next time.
  }
}
