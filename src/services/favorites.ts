import { err, ok, type Result } from "@/lib/result";
import { toErrorMessage } from "@/lib/utils/errors";
import { favoriteInputSchema } from "@/lib/validation/learning";
import { issueMessage } from "@/lib/validation/primitives";
import type { ArtworkCard, Favorite } from "@/types/domain";

import type { SupabaseClientInstance } from "./artworks";

const FAVORITE_COLUMNS = `
  artwork_id, created_at,
  artworks (
    id, title, slug, year_created, image_url, image_alt_text, image_source,
    is_featured, artists ( id, name )
  )
`;

/** The user's saved artworks, most recently saved first. */
export async function listFavoriteArtworks(
  client: SupabaseClientInstance,
  userId: string,
): Promise<Result<ArtworkCard[]>> {
  const { data, error } = await client
    .from("favorites")
    .select(FAVORITE_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return err(error.message);
  }

  return ok(
    (data ?? []).flatMap((row) => {
      const artwork = row.artworks;

      if (!artwork) {
        return [];
      }

      return [
        {
          id: artwork.id,
          title: artwork.title,
          slug: artwork.slug,
          yearCreated: artwork.year_created,
          imageUrl: artwork.image_url,
          imageAltText: artwork.image_alt_text,
          imageSource: artwork.image_source,
          isFeatured: artwork.is_featured,
          artist: artwork.artists
            ? { id: artwork.artists.id, name: artwork.artists.name }
            : null,
        },
      ];
    }),
  );
}

/** Save an artwork for a user. Saving twice is harmless and returns the row. */
export async function addFavorite(
  client: SupabaseClientInstance,
  input: unknown,
): Promise<Result<Favorite>> {
  const parsed = favoriteInputSchema.safeParse(input);

  if (!parsed.success) {
    return err(issueMessage(parsed.error));
  }

  try {
    const { data, error } = await client
      .from("favorites")
      .upsert(
        { user_id: parsed.data.userId, artwork_id: parsed.data.artworkId },
        { onConflict: "user_id,artwork_id", ignoreDuplicates: false },
      )
      .select()
      .single();

    if (error) {
      return err(error.message);
    }

    return ok(data);
  } catch (error) {
    return err(toErrorMessage(error));
  }
}

/** Remove a saved artwork. Removing one that is not saved succeeds. */
export async function removeFavorite(
  client: SupabaseClientInstance,
  input: unknown,
): Promise<Result<true>> {
  const parsed = favoriteInputSchema.safeParse(input);

  if (!parsed.success) {
    return err(issueMessage(parsed.error));
  }

  const { error } = await client
    .from("favorites")
    .delete()
    .eq("user_id", parsed.data.userId)
    .eq("artwork_id", parsed.data.artworkId);

  if (error) {
    return err(error.message);
  }

  return ok(true);
}

/** Whether the artwork is currently saved by the user. */
export async function isFavorited(
  client: SupabaseClientInstance,
  input: unknown,
): Promise<Result<boolean>> {
  const parsed = favoriteInputSchema.safeParse(input);

  if (!parsed.success) {
    return err(issueMessage(parsed.error));
  }

  const { data, error } = await client
    .from("favorites")
    .select("artwork_id")
    .eq("user_id", parsed.data.userId)
    .eq("artwork_id", parsed.data.artworkId)
    .maybeSingle();

  if (error) {
    return err(error.message);
  }

  return ok(data !== null);
}
