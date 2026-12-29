"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { setFavoriteAction } from "@/lib/favorites/actions";
import type { FavoriteActionState } from "@/lib/favorites/action-types";

export type FavoriteButtonProps = {
  artworkId: string;
  isFavorite: boolean;
  isAuthenticated: boolean;
};

const INITIAL_STATE: FavoriteActionState = { status: "idle" };

/**
 * Save / remove an artwork from the signed-in user's collection.
 *
 * Guests get a link to the login page that returns them to this artwork.
 */
export function FavoriteButton({
  artworkId,
  isFavorite,
  isAuthenticated,
}: FavoriteButtonProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    setFavoriteAction,
    INITIAL_STATE,
  );

  const favorite =
    state.status === "success" && typeof state.favorite === "boolean"
      ? state.favorite
      : isFavorite;

  useEffect(() => {
    if (state.status === "success") {
      router.refresh();
    }
  }, [state, router]);

  if (!isAuthenticated) {
    return (
      <Link
        href={`/login?next=${encodeURIComponent(`/artworks/${artworkId}`)}`}
        className={buttonVariants({ variant: "outline" })}
      >
        <Heart aria-hidden="true" className="size-4" />
        Log in to save
      </Link>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <form action={formAction}>
        <input type="hidden" name="artworkId" value={artworkId} />
        <input
          type="hidden"
          name="favorite"
          value={favorite ? "false" : "true"}
        />
        <Button
          type="submit"
          variant={favorite ? "secondary" : "outline"}
          disabled={pending}
        >
          <Heart
            aria-hidden="true"
            className={favorite ? "size-4 fill-current" : "size-4"}
          />
          {favorite ? "Saved" : "Save"}
        </Button>
      </form>

      {state.status === "error" && state.message ? (
        <p role="alert" className="text-sm text-red-600">
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
