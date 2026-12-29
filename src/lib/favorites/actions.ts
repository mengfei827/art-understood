"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { getCurrentUser } from "@/lib/auth/session";
import type { FavoriteActionState } from "@/lib/favorites/action-types";
import { addFavorite, removeFavorite } from "@/services/favorites";
import { createAdminClient } from "@/lib/supabase/admin";

const favoriteFormSchema = z.object({
  artworkId: z.uuid("Invalid artwork"),
  favorite: z.enum(["true", "false"]),
});

/**
 * Save or remove an artwork for the signed-in user.
 *
 * The form carries the desired end state ("true" = save), so a double submit
 * converges on the same result.
 */
export async function setFavoriteAction(
  _previousState: FavoriteActionState,
  formData: FormData,
): Promise<FavoriteActionState> {
  const parsed = favoriteFormSchema.safeParse({
    artworkId: formData.get("artworkId"),
    favorite: formData.get("favorite"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Invalid favourite request" };
  }

  const user = await getCurrentUser();

  if (!user) {
    return { status: "error", message: "Log in to save artworks." };
  }

  const supabase = await createAdminClient();

  if (!supabase) {
    return { status: "error", message: "Saving artworks is temporarily unavailable." };
  }

  const favorite = parsed.data.favorite === "true";

  const result = favorite
    ? await addFavorite(supabase, {
        userId: user.id,
        artworkId: parsed.data.artworkId,
      })
    : await removeFavorite(supabase, {
        userId: user.id,
        artworkId: parsed.data.artworkId,
      });

  if (!result.ok) {
    return { status: "error", message: result.error };
  }

  revalidatePath(`/artworks/${parsed.data.artworkId}`);
  revalidatePath("/collection");

  return { status: "success", favorite };
}
