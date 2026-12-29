import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { ArtworkImage } from "@/components/artwork/artwork-image";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingState } from "@/components/common/loading-state";
import { GuestContinueLearning } from "@/components/home/guest-continue";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { SITE } from "@/lib/constants/site";
import { createClient } from "@/lib/supabase/server";
import { getDailyFeaturedArtwork } from "@/services/daily-artwork";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-10 text-center">
        <p className="text-sm font-medium tracking-[0.25em] text-primary uppercase">
          Art Appreciation, Made Simple
        </p>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {SITE.tagline}
        </h1>
      </header>

      <GuestContinueLearning />

      <Suspense fallback={<LoadingState label="Finding today's artwork..." />}>
        <DailyFeaturedArtwork />
      </Suspense>
    </div>
  );
}

async function DailyFeaturedArtwork() {
  // The selection depends on today's date, so this section renders per request
  // rather than being baked into the static shell.
  await connection();

  const supabase = await createClient();
  const result = await getDailyFeaturedArtwork(supabase);

  if (!result.ok) {
    return (
      <ErrorState
        title="Could not load today's artwork"
        message={result.error}
        action={
          <Link
            href="/explore"
            className={buttonVariants({ variant: "outline" })}
          >
            Browse artworks
          </Link>
        }
      />
    );
  }

  if (!result.data) {
    return (
      <EmptyState
        title="No artworks yet"
        description="Once an artwork is published, today's pick will appear here."
        action={
          <Link
            href="/explore"
            className={buttonVariants({ variant: "outline" })}
          >
            Explore
          </Link>
        }
      />
    );
  }

  const { artwork, introduction, lessonId } = result.data;

  return (
    <section aria-labelledby="daily-artwork-title">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="font-serif text-2xl font-semibold">
          Today&apos;s artwork
        </h2>
        <Badge variant="outline">Daily pick</Badge>
      </div>

      <div className="grid gap-8 md:grid-cols-2 md:items-center">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted">
          <ArtworkImage
            src={artwork.imageUrl}
            alt={artwork.imageAltText ?? artwork.title}
            sizes="(min-width: 768px) 50vw, 100vw"
            priority
          />
        </div>

        <div>
          <h3
            id="daily-artwork-title"
            className="font-serif text-3xl font-semibold tracking-tight"
          >
            {artwork.title}
          </h3>

          <p className="mt-2 text-muted-foreground">
            {artwork.artist?.name ?? "Unknown artist"}
            {artwork.yearCreated ? ` · ${artwork.yearCreated}` : ""}
          </p>

          {introduction ? (
            <p className="mt-4 leading-7">{introduction}</p>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            {lessonId ? (
              <Link
                href={`/lessons/${lessonId}/intro`}
                className={buttonVariants()}
              >
                Start the lesson
              </Link>
            ) : null}

            <Link
              href={`/artworks/${artwork.id}`}
              className={buttonVariants({ variant: "outline" })}
            >
              View artwork
            </Link>
          </div>
        </div>
      </div>

      {artwork.imageSource ? (
        <p className="mt-6 text-xs text-muted-foreground">
          Image source: {artwork.imageSource}
        </p>
      ) : null}
    </section>
  );
}
