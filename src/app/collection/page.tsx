import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ArtworkCard } from "@/components/artwork/artwork-card";
import { FavoriteButton } from "@/components/artwork/favorite-button";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingState } from "@/components/common/loading-state";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { listFavoriteArtworks } from "@/services/favorites";

export const metadata: Metadata = {
  title: "Collection",
  description: "Artworks you have saved.",
};

export const instant = false;

export default function CollectionPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
          Your collection
        </h1>
        <p className="mt-2 text-muted-foreground">
          Artworks you have saved to look at again.
        </p>
      </header>

      <Suspense fallback={<LoadingState label="Loading your collection..." />}>
        <CollectionGrid />
      </Suspense>
    </div>
  );
}

async function CollectionGrid() {
  const user = await requireUser("/collection");
  const supabase = await createClient();
  const result = await listFavoriteArtworks(supabase, user.id);

  if (!result.ok) {
    return (
      <ErrorState
        title="Could not load your collection"
        message={result.error}
      />
    );
  }

  if (result.data.length === 0) {
    return (
      <EmptyState
        title="No saved artworks yet"
        description="Open an artwork and choose Save to add it here."
        action={
          <Link href="/explore" className={buttonVariants()}>
            Explore artworks
          </Link>
        }
      />
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {result.data.map((artwork, index) => (
        <li key={artwork.id} className="flex flex-col gap-3">
          <ArtworkCard artwork={artwork} priority={index < 3} />
          <FavoriteButton artworkId={artwork.id} isFavorite isAuthenticated />
        </li>
      ))}
    </ul>
  );
}
