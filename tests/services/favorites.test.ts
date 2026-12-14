import { describe, expect, it } from "vitest";

import {
  addFavorite,
  isFavorited,
  listFavoriteArtworks,
  removeFavorite,
} from "@/services/favorites";

import { callsTo, createFakeClient } from "../lib/fake-supabase";

const userId = "9f6c1e2a-3b7d-4c8e-9f10-2a3b4c5d6e7f";
const artworkId = "1b2c3d4e-5f60-4a7b-8c9d-0e1f2a3b4c5d";

const favoriteRow = {
  artwork_id: artworkId,
  created_at: "2026-12-11T10:00:00.000Z",
  artworks: {
    id: artworkId,
    title: "The Starry Night",
    slug: "the-starry-night",
    year_created: "1889",
    image_url: "https://example.test/starry-night.jpg",
    image_alt_text: "A swirling night sky",
    image_source: "MoMA",
    is_featured: false,
    artists: { id: "artist-1", name: "Vincent van Gogh" },
  },
};

describe("listFavoriteArtworks", () => {
  it("maps saved artworks to the card shape", async () => {
    const { client, calls } = createFakeClient({
      data: [favoriteRow],
      error: null,
    });

    const result = await listFavoriteArtworks(client, userId);

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data[0]).toMatchObject({
      id: artworkId,
      title: "The Starry Night",
      artist: { name: "Vincent van Gogh" },
    });
    expect(callsTo(calls, "eq")).toEqual([["user_id", userId]]);
  });

  it("skips a favourite whose artwork has been deleted", async () => {
    const { client } = createFakeClient({
      data: [{ ...favoriteRow, artworks: null }],
      error: null,
    });

    const result = await listFavoriteArtworks(client, userId);

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data).toEqual([]);
  });

  it("returns a failure instead of throwing", async () => {
    const { client } = createFakeClient({
      data: null,
      error: { message: "permission denied for table favorites" },
    });

    await expect(listFavoriteArtworks(client, userId)).resolves.toEqual({
      ok: false,
      error: "permission denied for table favorites",
    });
  });
});

describe("addFavorite", () => {
  it("rejects malformed input before touching the database", async () => {
    const { client, calls } = createFakeClient({ data: null, error: null });

    const result = await addFavorite(client, {
      userId,
      artworkId: "not-a-uuid",
    });

    expect(result.ok).toBe(false);
    expect(calls).toEqual([]);
  });

  it("upserts the pair so saving twice is harmless", async () => {
    const { client, calls } = createFakeClient({
      data: { user_id: userId, artwork_id: artworkId },
      error: null,
    });

    const result = await addFavorite(client, { userId, artworkId });

    if (!result.ok) {
      throw new Error(result.error);
    }

    expect(result.data).toMatchObject({ artwork_id: artworkId });

    const [payload, options] = callsTo(calls, "upsert")[0] as [
      Record<string, unknown>,
      Record<string, unknown>,
    ];
    expect(payload).toEqual({ user_id: userId, artwork_id: artworkId });
    expect(options).toMatchObject({ onConflict: "user_id,artwork_id" });
  });
});

describe("removeFavorite", () => {
  it("deletes the exact pair", async () => {
    const { client, calls } = createFakeClient({ data: null, error: null });

    const result = await removeFavorite(client, { userId, artworkId });

    expect(result).toEqual({ ok: true, data: true });
    expect(callsTo(calls, "eq")).toEqual([
      ["user_id", userId],
      ["artwork_id", artworkId],
    ]);
  });

  it("reports a database error", async () => {
    const { client } = createFakeClient({
      data: null,
      error: { message: "permission denied" },
    });

    const result = await removeFavorite(client, { userId, artworkId });

    expect(result.ok).toBe(false);
  });
});

describe("isFavorited", () => {
  it("is true when the row exists", async () => {
    const { client } = createFakeClient({
      data: { artwork_id: artworkId },
      error: null,
    });

    const result = await isFavorited(client, { userId, artworkId });

    expect(result).toEqual({ ok: true, data: true });
  });

  it("is false when the row is missing", async () => {
    const { client } = createFakeClient({ data: null, error: null });

    const result = await isFavorited(client, { userId, artworkId });

    expect(result).toEqual({ ok: true, data: false });
  });
});
