import { err, ok, type Result } from "@/lib/result";
import type { Artist } from "@/types/domain";

import type { SupabaseClientInstance } from "./artworks";

export type ArtistSummary = Pick<
  Artist,
  "id" | "name" | "slug" | "nationality" | "birth_year" | "death_year"
>;

/** Every artist, alphabetically. */
export async function listArtists(
  client: SupabaseClientInstance,
): Promise<Result<ArtistSummary[]>> {
  const { data, error } = await client
    .from("artists")
    .select("id, name, slug, nationality, birth_year, death_year")
    .order("name", { ascending: true });

  if (error) {
    return err(error.message);
  }

  return ok(data ?? []);
}

/** One artist with their biography. */
export async function getArtistBySlug(
  client: SupabaseClientInstance,
  slug: string,
): Promise<Result<Artist>> {
  const { data, error } = await client
    .from("artists")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error) {
    return err(error.message);
  }

  return ok(data);
}
