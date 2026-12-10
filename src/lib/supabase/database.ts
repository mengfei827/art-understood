import { supabase } from "./client";

// Get all published lessons
export async function getPublishedLessons() {
  const { data, error } = await supabase
    .from("lessons")
    .select(
      `
      *,
      artworks (
        id,
        title,
        image_url,
        year_created,
        artists (
          id,
          name
        )
      )
    `,
    )
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}

// Get featured artworks
export async function getFeaturedArtworks() {
  const { data, error } = await supabase
    .from("artworks")
    .select(
      `
      *,
      artists (
        id,
        name
      ),
      art_movements (
        id,
        name
      )
    `,
    )
    .eq("is_featured", true);

  if (error) {
    throw error;
  }

  return data ?? [];
}

// Get artwork details by ID
export async function getArtworkById(id: string) {
  const { data, error } = await supabase
    .from("artworks")
    .select(
      `
      *,
      artists (
        id,
        name,
        biography
      ),
      art_movements (
        id,
        name,
        description
      ),
      lessons (
        id,
        title,
        slug,
        introduction,
        estimated_minutes,
        is_published
      )
    `,
    )
    .eq("id", id)
    .single();

  if (error) {
    throw error;
  }

  return data;
}
