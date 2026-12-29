import { z } from "zod";

export const GUEST_PROGRESS_STORAGE_KEY = "art-understood:guest-progress";
export const GUEST_PROGRESS_VERSION = 1;

/** Lesson sections in the order a learner walks through them. */
export const GUEST_SECTIONS = [
  "discover",
  "observe",
  "understand",
  "interact",
  "reflect",
] as const;

export type GuestSection = (typeof GUEST_SECTIONS)[number];

export const guestProgressEntrySchema = z.object({
  lessonId: z.uuid(),
  lessonTitle: z.string().trim().min(1).max(300),
  lastSection: z.enum(GUEST_SECTIONS),
  isCompleted: z.boolean(),
  score: z.number().int().min(0).max(100).nullable(),
  questionsCorrect: z.number().int().min(0).nullable(),
  questionsTotal: z.number().int().min(0).nullable(),
  updatedAt: z.iso.datetime(),
});

export const guestProgressStoreSchema = z.object({
  version: z.literal(GUEST_PROGRESS_VERSION),
  entries: z.array(guestProgressEntrySchema),
});

export type GuestProgressEntry = z.infer<typeof guestProgressEntrySchema>;
export type GuestProgressStore = z.infer<typeof guestProgressStoreSchema>;

export function emptyGuestProgress(): GuestProgressStore {
  return { version: GUEST_PROGRESS_VERSION, entries: [] };
}

export function sectionIndex(section: GuestSection): number {
  return GUEST_SECTIONS.indexOf(section);
}

function laterTimestamp(a: string, b: string): string {
  return Date.parse(b) > Date.parse(a) ? b : a;
}

function bestQuizResult(
  entries: GuestProgressEntry[],
): Pick<GuestProgressEntry, "score" | "questionsCorrect" | "questionsTotal"> {
  const completedWithScore = entries.filter(
    (entry) => entry.isCompleted && entry.score !== null,
  );

  if (completedWithScore.length === 0) {
    return { score: null, questionsCorrect: null, questionsTotal: null };
  }

  const best = completedWithScore.reduce<GuestProgressEntry>(
    (winner, candidate) =>
      (candidate.score ?? 0) > (winner.score ?? 0) ? candidate : winner,
    completedWithScore[0],
  );

  return {
    score: best.score,
    questionsCorrect: best.questionsCorrect,
    questionsTotal: best.questionsTotal,
  };
}

/**
 * Combine an existing guest entry with a newer update without losing progress:
 * the furthest section wins, completion sticks, and the best quiz result is
 * kept.
 */
export function mergeGuestProgressEntries(
  existing: GuestProgressEntry | null,
  incoming: GuestProgressEntry,
): GuestProgressEntry {
  if (!existing) {
    return incoming;
  }

  const lastSection =
    sectionIndex(incoming.lastSection) >= sectionIndex(existing.lastSection)
      ? incoming.lastSection
      : existing.lastSection;

  return {
    lessonId: incoming.lessonId,
    lessonTitle: incoming.lessonTitle || existing.lessonTitle,
    lastSection,
    isCompleted: existing.isCompleted || incoming.isCompleted,
    ...bestQuizResult([existing, incoming]),
    updatedAt: laterTimestamp(existing.updatedAt, incoming.updatedAt),
  };
}

/** Insert or merge one lesson's progress, newest activity first. */
export function upsertGuestProgress(
  store: GuestProgressStore,
  entry: GuestProgressEntry,
): GuestProgressStore {
  const existing =
    store.entries.find((candidate) => candidate.lessonId === entry.lessonId) ??
    null;

  const merged = mergeGuestProgressEntries(existing, entry);

  const entries = [
    ...store.entries.filter(
      (candidate) => candidate.lessonId !== entry.lessonId,
    ),
    merged,
  ].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

  return { version: GUEST_PROGRESS_VERSION, entries };
}
