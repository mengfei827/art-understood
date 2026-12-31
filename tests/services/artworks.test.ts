import { describe, expect, it } from "vitest";

import { getArtworkById, listArtworks } from "@/services/artworks";

import { callsTo, createFakeClient } from "../lib/fake-supabase";

const cardRow = {
  id: "artwork-1",
  title: "Mona Lisa",
  slug: "mona-lisa",
  year_created: "c. 1503–1519",
  image_url: "https://example.test/mona-lisa.jpg",
  image_alt_text: "Portrait of a woman",
  image_source: "Musée du Louvre",
  is_featured: false,
  artists: { id: "artist-1", name: "Leonardo da Vinci" },
};

const detailRow = {
  ...cardRow,
  medium: "Oil on poplar panel",
  dimensions: "77 × 53 cm",
  description: "A woman sits before a distant landscape.",
  image_license: "Public domain",
  image_attribution: "Leonardo da Vinci, Mona Lisa",
  museum_name: "Musée du Louvre",
  museum_url: "https://example.test/louvre",
  artists: { id: "artist-1", name: "Leonardo da Vinci", biography: "Painter" },
  art_movements: { id: "movement-1", name: "High Renaissance" },
  lessons: [
    {
      id: "lesson-1",
      title: "Learn about Mona Lisa",
      slug: "mona-lisa-introduction",
      estimated_minutes: 5,
      is_published: true,
    },
  ],
};

describe("listArtworks", () => {
  it("maps rows to the card shape the UI consumes", async () => {
    const { client } = createFakeClient({ data: [cardRow], error: null });

    const result = await listArtworks(client);

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data).toEqual([
      {
        id: "artwork-1",
        title: "Mona Lisa",
        slug: "mona-lisa",
        yearCreated: "c. 1503–1519",
        imageUrl: "https://example.test/mona-lisa.jpg",
        imageAltText: "Portrait of a woman",
        imageSource: "Musée du Louvre",
        isFeatured: false,
        artist: { id: "artist-1", name: "Leonardo da Vinci" },
      },
    ]);
  });

  it("tolerates an artwork without an artist", async () => {
    const { client } = createFakeClient({
      data: [{ ...cardRow, artists: null }],
      error: null,
    });

    const result = await listArtworks(client);

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data[0].artist).toBeNull();
  });

  it("returns an empty list when there are no artworks", async () => {
    const { client } = createFakeClient({ data: null, error: null });

    const result = await listArtworks(client);

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data).toEqual([]);
  });

  it("returns a failure instead of throwing when the query fails", async () => {
    const { client } = createFakeClient({
      data: null,
      error: { message: "relation does not exist" },
    });

    await expect(listArtworks(client)).resolves.toEqual({
      ok: false,
      error: "relation does not exist",
    });
  });

  it("orders newest first, filters featured artworks, and applies a limit", async () => {
    const { client, calls } = createFakeClient({ data: [], error: null });

    await listArtworks(client, { limit: 6, featuredOnly: true });

    expect(callsTo(calls, "from")).toEqual([["artworks"]]);
    expect(callsTo(calls, "order")).toEqual([
      ["created_at", { ascending: false }],
      ["id", { ascending: true }],
    ]);
    expect(callsTo(calls, "eq")).toEqual([["is_featured", true]]);
    expect(callsTo(calls, "limit")).toEqual([[6]]);
  });
});

describe("getArtworkById", () => {
  it("maps the detail row and picks the published lesson", async () => {
    const { client } = createFakeClient({ data: detailRow, error: null });

    const result = await getArtworkById(client, "artwork-1");

    if (!result.ok || !result.data) {
      throw new Error(result.ok ? "expected an artwork" : result.error);
    }

    expect(result.data).toMatchObject({
      title: "Mona Lisa",
      medium: "Oil on poplar panel",
      museumName: "Musée du Louvre",
      artist: { name: "Leonardo da Vinci", biography: "Painter" },
      movement: { name: "High Renaissance" },
      lesson: {
        id: "lesson-1",
        estimatedMinutes: 5,
      },
    });
  });

  it("forwards an abort signal for a fresh post-write read", async () => {
    const { client, calls } = createFakeClient({ data: detailRow, error: null });
    const signal = new AbortController().signal;

    await getArtworkById(client, "artwork-1", { signal });

    expect(callsTo(calls, "abortSignal")).toEqual([[signal]]);
  });

  it("ignores an unpublished lesson", async () => {
    const { client } = createFakeClient({
      data: {
        ...detailRow,
        lessons: [{ ...detailRow.lessons[0], is_published: false }],
      },
      error: null,
    });

    const result = await getArtworkById(client, "artwork-1");

    if (!result.ok || !result.data) {
      throw new Error(result.ok ? "expected an artwork" : result.error);
    }

    expect(result.data.lesson).toBeNull();
  });

  it("returns null when the artwork does not exist", async () => {
    const { client, calls } = createFakeClient({ data: null, error: null });

    const result = await getArtworkById(client, "missing");

    expect(result).toEqual({ ok: true, data: null });
    expect(callsTo(calls, "maybeSingle")).toHaveLength(1);
  });

  it("still reports a real query failure", async () => {
    const { client } = createFakeClient({
      data: null,
      error: { message: "permission denied for table artworks" },
    });

    const result = await getArtworkById(client, "artwork-1");

    expect(result.ok).toBe(false);
  });
});
