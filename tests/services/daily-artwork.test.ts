import { describe, expect, it } from "vitest";

import {
  dayIndex,
  getDailyFeaturedArtwork,
  pickDailyArtwork,
} from "@/services/daily-artwork";

import { callsTo, createFakeClient } from "../lib/fake-supabase";

const row = {
  id: "artwork-1",
  title: "Mona Lisa",
  slug: "mona-lisa",
  year_created: "c. 1503–1519",
  image_url: "https://example.test/mona-lisa.jpg",
  image_alt_text: "Portrait of a woman",
  image_source: "Musée du Louvre",
  is_featured: false,
  description: "A portrait with an ambiguous smile.",
  artists: { id: "artist-1", name: "Leonardo da Vinci" },
  lessons: [
    { id: "lesson-1", introduction: "A calm portrait.", is_published: true },
  ],
};

const day = (iso: string) => new Date(iso);

describe("dayIndex", () => {
  it("is the same for any time within one UTC day", () => {
    expect(dayIndex(day("2026-12-14T00:00:00Z"))).toBe(
      dayIndex(day("2026-12-14T23:59:59Z")),
    );
  });

  it("advances by one on the next UTC day", () => {
    expect(dayIndex(day("2026-12-15T00:00:00Z"))).toBe(
      dayIndex(day("2026-12-14T00:00:00Z")) + 1,
    );
  });
});

describe("pickDailyArtwork", () => {
  const artworks = ["a", "b", "c"];

  it("returns null for an empty list", () => {
    expect(pickDailyArtwork([], day("2026-12-14T12:00:00Z"))).toBeNull();
  });

  it("is deterministic for a given day", () => {
    const first = pickDailyArtwork(artworks, day("2026-12-14T08:00:00Z"));
    const second = pickDailyArtwork(artworks, day("2026-12-14T18:00:00Z"));

    expect(first).toBe(second);
  });

  it("advances to the next artwork the following day", () => {
    const today = pickDailyArtwork(artworks, day("2026-12-14T12:00:00Z"));
    const tomorrow = pickDailyArtwork(artworks, day("2026-12-15T12:00:00Z"));

    expect(today).not.toBe(tomorrow);
  });

  it("cycles through every artwork once per cycle", () => {
    const seen = new Set<string | null>();

    for (let offset = 0; offset < artworks.length; offset += 1) {
      seen.add(
        pickDailyArtwork(artworks, day(`2026-12-${14 + offset}T12:00:00Z`)),
      );
    }

    expect(seen.size).toBe(artworks.length);
  });

  it("always returns the only artwork when there is one", () => {
    expect(pickDailyArtwork(["only"], day("2026-12-14T12:00:00Z"))).toBe(
      "only",
    );
    expect(pickDailyArtwork(["only"], day("2027-06-01T12:00:00Z"))).toBe(
      "only",
    );
  });
});

describe("getDailyFeaturedArtwork", () => {
  it("maps the artwork and uses the published lesson introduction", async () => {
    const { client, calls } = createFakeClient({ data: [row], error: null });

    const result = await getDailyFeaturedArtwork(
      client,
      day("2026-12-14T12:00:00Z"),
    );

    if (!result.ok || !result.data) {
      throw new Error(result.ok ? "expected an artwork" : result.error);
    }

    expect(result.data).toMatchObject({
      introduction: "A calm portrait.",
      lessonId: "lesson-1",
      artwork: {
        id: "artwork-1",
        title: "Mona Lisa",
        artist: { name: "Leonardo da Vinci" },
      },
    });
    expect(callsTo(calls, "order")).toEqual([
      ["created_at", { ascending: true }],
      ["id", { ascending: true }],
    ]);
  });

  it("falls back to the artwork description when no lesson is published", async () => {
    const { client } = createFakeClient({
      data: [{ ...row, lessons: [] }],
      error: null,
    });

    const result = await getDailyFeaturedArtwork(
      client,
      day("2026-12-14T12:00:00Z"),
    );

    if (!result.ok || !result.data) {
      throw new Error(result.ok ? "expected an artwork" : result.error);
    }

    expect(result.data.introduction).toBe(
      "A portrait with an ambiguous smile.",
    );
    expect(result.data.lessonId).toBeNull();
  });

  it("ignores an unpublished lesson", async () => {
    const { client } = createFakeClient({
      data: [{ ...row, lessons: [{ ...row.lessons[0], is_published: false }] }],
      error: null,
    });

    const result = await getDailyFeaturedArtwork(
      client,
      day("2026-12-14T12:00:00Z"),
    );

    if (!result.ok || !result.data) {
      throw new Error(result.ok ? "expected an artwork" : result.error);
    }

    expect(result.data.lessonId).toBeNull();
  });

  it("returns null when the collection is empty", async () => {
    const { client } = createFakeClient({ data: [], error: null });

    const result = await getDailyFeaturedArtwork(client);

    expect(result).toEqual({ ok: true, data: null });
  });

  it("returns a failure instead of throwing", async () => {
    const { client } = createFakeClient({
      data: null,
      error: { message: "permission denied for table artworks" },
    });

    await expect(getDailyFeaturedArtwork(client)).resolves.toEqual({
      ok: false,
      error: "permission denied for table artworks",
    });
  });
});
