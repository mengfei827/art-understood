import { err, ok, type Result } from "@/lib/result";
import type { ArtworkCard } from "@/types/domain";

import type { SupabaseClientInstance } from "./artworks";

const DAILY_COLUMNS = `
  id, title, slug, year_created, image_url, image_alt_text, image_source,
  is_featured, description,
  artists ( id, name ),
  lessons ( id, introduction, is_published )
`;

export type DailyArtwork = {
  artwork: ArtworkCard;
  /** The lesson introduction, falling back to the artwork description. */
  introduction: string | null;
  /** The published lesson to start, when there is one. */
  lessonId: string | null;
};

/**
 * Whole days since the Unix epoch, in UTC.
 *
 * UTC, not local time, so every visitor sees the same artwork on the same
 * calendar day and the value never depends on the server's time zone.
 */
export function dayIndex(date: Date): number {
  return Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) /
      86_400_000,
  );
}

/**
 * The confirmed daily selection rule: rotate through the artwork list, one per
 * day, in the order the list is given.
 *
 * Deterministic (same day, same artwork), self-advancing (no cron job or
 * scheduled task) and evenly distributed (every artwork comes up once per
 * cycle). The list must be supplied in a stable order.
 */
export function pickDailyArtwork<T>(items: readonly T[], date: Date): T | null {
  if (items.length === 0) {
    return null;
  }

  const index = dayIndex(date) % items.length;

  return items[index] ?? null;
}

/** The artwork to feature on the home page today. */
export async function getDailyFeaturedArtwork(
  client: SupabaseClientInstance,
  date: Date = new Date(),
): Promise<Result<DailyArtwork | null>> {
  const { data, error } = await client
    .from("artworks")
    .select(DAILY_COLUMNS)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    return err(error.message);
  }

  const candidates: DailyArtwork[] = (data ?? []).map((row) => {
    const lesson = row.lessons?.find((entry) => entry.is_published) ?? null;

    return {
      artwork: {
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
      },
      introduction: lesson?.introduction ?? row.description,
      lessonId: lesson?.id ?? null,
    };
  });

  return ok(pickDailyArtwork(candidates, date));
}
