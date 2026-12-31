import type { SupabaseClient } from "@supabase/supabase-js";

import { err, ok, type Result } from "@/lib/result";
import type { Database } from "@/types/database.types";
import type { ArtworkCard, ArtworkDetail } from "@/types/domain";

export type SupabaseClientInstance = SupabaseClient<Database>;

const CARD_COLUMNS =
  "id, title, slug, year_created, image_url, image_alt_text, image_source, is_featured, artists ( id, name )";

const DETAIL_COLUMNS = `
  id, title, slug, year_created, medium, dimensions, description,
  image_url, image_alt_text, image_source, image_license, image_attribution,
  museum_name, museum_url, is_featured,
  artists ( id, name, biography ),
  art_movements ( id, name ),
  lessons ( id, title, slug, estimated_minutes, is_published )
`;

export type ListArtworksOptions = {
  limit?: number;
  featuredOnly?: boolean;
};

/** Artworks for a list or grid, newest first. */
export async function listArtworks(
  client: SupabaseClientInstance,
  options: ListArtworksOptions = {},
): Promise<Result<ArtworkCard[]>> {
  const { limit, featuredOnly = false } = options;

  let query = client
    .from("artworks")
    .select(CARD_COLUMNS)
    .order("created_at", { ascending: false })
    .order("id", { ascending: true });

  if (featuredOnly) {
    query = query.eq("is_featured", true);
  }

  if (limit !== undefined) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    return err(error.message);
  }

  return ok(
    (data ?? []).map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      yearCreated: row.year_created,
      imageUrl: row.image_url,
      imageAltText: row.image_alt_text,
      imageSource: row.image_source,
      isFeatured: row.is_featured,
      artist: row.artists
        ? { id: row.artists.id, name: row.artists.name }
        : null,
    })),
  );
}

/** One artwork with its artist, movement, and published lesson. */
export async function getArtworkById(
  client: SupabaseClientInstance,
  id: string,
  options: { signal?: AbortSignal } = {},
): Promise<Result<ArtworkDetail | null>> {
  let query = client
    .from("artworks")
    .select(DETAIL_COLUMNS)
    .eq("id", id);

  if (options.signal) {
    query = query.abortSignal(options.signal);
  }

  const { data, error } = await query.maybeSingle();

  if (error) {
    return err(error.message);
  }

  if (!data) {
    return ok(null);
  }

  const lesson = data.lessons?.find((row) => row.is_published) ?? null;

  return ok({
    id: data.id,
    title: data.title,
    slug: data.slug,
    yearCreated: data.year_created,
    medium: data.medium,
    dimensions: data.dimensions,
    description: data.description,
    imageUrl: data.image_url,
    imageAltText: data.image_alt_text,
    imageSource: data.image_source,
    imageLicense: data.image_license,
    imageAttribution: data.image_attribution,
    museumName: data.museum_name,
    museumUrl: data.museum_url,
    isFeatured: data.is_featured,
    artist: data.artists
      ? {
          id: data.artists.id,
          name: data.artists.name,
          biography: data.artists.biography,
        }
      : null,
    movement: data.art_movements
      ? { id: data.art_movements.id, name: data.art_movements.name }
      : null,
    lesson: lesson
      ? {
          id: lesson.id,
          title: lesson.title,
          slug: lesson.slug,
          estimatedMinutes: lesson.estimated_minutes,
        }
      : null,
  });
}
