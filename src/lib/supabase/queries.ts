import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database.types";

/**
 * Named client type so every query helper accepts either the browser client or
 * the server client. It also keeps the helpers independent of how a client was
 * created, which makes them testable with a stand-in client.
 */
export type SupabaseClientInstance = SupabaseClient<Database>;

/**
 * Read-only queries shared by pages. Write operations belong to the services
 * layer introduced in Phase 5.
 *
 * Every helper returns a discriminated result instead of throwing, so a page
 * can render an error state for a failed query without relying on an error
 * boundary. Database and network failures surface as `{ ok: false, error }`.
 */

const ARTWORK_LIST_COLUMNS =
  "id, title, slug, year_created, image_url, image_source, is_featured, artists ( id, name )";

const ARTWORK_DETAIL_COLUMNS = `
  *,
  artists ( id, name, biography ),
  art_movements ( id, name, description ),
  lessons ( id, title, slug, introduction, estimated_minutes, is_published )
`;

const LESSON_LIST_COLUMNS = `
  *,
  artworks (
    id,
    title,
    image_url,
    year_created,
    artists ( id, name )
  )
`;

export type ListArtworksOptions = {
  /** Maximum number of rows to return. Unlimited when omitted. */
  limit?: number;
  /** Restrict the result to artworks flagged for the home page. */
  featuredOnly?: boolean;
};

/** Retrieve artworks for a list view, newest first. */
export async function listArtworks(
  client: SupabaseClientInstance,
  options: ListArtworksOptions = {},
) {
  const { limit, featuredOnly = false } = options;

  let query = client
    .from("artworks")
    .select(ARTWORK_LIST_COLUMNS)
    .order("created_at", { ascending: false });

  if (featuredOnly) {
    query = query.eq("is_featured", true);
  }

  if (limit !== undefined) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    return { ok: false as const, error: error.message };
  }

  return { ok: true as const, data: data ?? [] };
}

/** Retrieve one artwork together with its artist, movement, and lesson. */
export async function getArtworkById(
  client: SupabaseClientInstance,
  id: string,
) {
  const { data, error } = await client
    .from("artworks")
    .select(ARTWORK_DETAIL_COLUMNS)
    .eq("id", id)
    .single();

  if (error) {
    return { ok: false as const, error: error.message };
  }

  return { ok: true as const, data };
}

/** Retrieve every published lesson with its artwork and artist, newest first. */
export async function getPublishedLessons(client: SupabaseClientInstance) {
  const { data, error } = await client
    .from("lessons")
    .select(LESSON_LIST_COLUMNS)
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error) {
    return { ok: false as const, error: error.message };
  }

  return { ok: true as const, data: data ?? [] };
}
