import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ArtworkCard } from "@/components/artwork/artwork-card";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingState } from "@/components/common/loading-state";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { listArtworks } from "@/services/artworks";

export const metadata: Metadata = {
  title: "Explore",
  description: "Browse every artwork in the collection.",
};

export default function ExplorePage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
          Explore
        </h1>
        <p className="mt-2 text-muted-foreground">
          Browse the collection, one painting at a time.
        </p>
      </header>

      <Suspense fallback={<LoadingState label="Loading artworks..." />}>
        <ArtworkGrid />
      </Suspense>
    </div>
  );
}

async function ArtworkGrid() {
  const supabase = await createClient();
  const result = await listArtworks(supabase);

  if (!result.ok) {
    return (
      <ErrorState
        title="Could not load artworks"
        message={result.error}
        action={
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back to home
          </Link>
        }
      />
    );
  }

  if (result.data.length === 0) {
    return (
      <EmptyState
        title="No artworks yet"
        description="The collection is being prepared. Check back soon."
        action={
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back to home
          </Link>
        }
      />
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {result.data.map((artwork, index) => (
        <li key={artwork.id}>
          <ArtworkCard artwork={artwork} priority={index < 3} />
        </li>
      ))}
    </ul>
  );
}
