import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArtworkImage } from "@/components/artwork/artwork-image";
import { FavoriteButton } from "@/components/artwork/favorite-button";
import { ErrorState } from "@/components/common/error-state";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getViewer } from "@/lib/auth/viewer";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { ensureArtworkContent } from "@/services/artwork-content";
import { getArtworkById } from "@/services/artworks";
import { isFavorited } from "@/services/favorites";

type ArtworkPageProps = {
  params: Promise<{ id: string }>;
};

/**
 * The page and its metadata both need the artwork id and the user's cookies, so
 * there is nothing meaningful to prerender without them. Opting out of instant
 * navigation lets the route block on its data instead of failing prerender.
 */
export const instant = false;

export async function generateMetadata({
  params,
}: ArtworkPageProps): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const result = await getArtworkById(supabase, id);

  if (!result.ok) {
    return { title: "Artwork not found" };
  }

  // Resolved before the response starts streaming, so a missing artwork gets a
  // real 404 status as well as the not-found screen.
  if (!result.data) {
    notFound();
  }

  return {
    title: result.data.title,
    description: result.data.description ?? undefined,
  };
}

export default async function ArtworkDetailPage({ params }: ArtworkPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const result = await getArtworkById(supabase, id);

  if (!result.ok) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <ErrorState title="Could not load artwork" message={result.error} />
      </div>
    );
  }

  if (!result.data) {
    notFound();
  }

  let artwork = result.data;

  // First visit without lesson content: generate it once and store it. Later
  // visits find the lesson in the database and never call the AI again.
  if (!artwork.lesson) {
    const admin = createAdminClient();

    if (admin) {
      const outcome = await ensureArtworkContent({
        artworkId: artwork.id,
        readClient: supabase,
        adminClient: admin,
      });
      console.log("outcome: ", outcome);

      if (outcome.status === "generated") {
        const refreshed = await getArtworkById(supabase, artwork.id);
        console.log("Refreshed artwork after content generation:", refreshed);
        if (refreshed.ok && refreshed.data) {
          artwork = refreshed.data;
        }
        console.log("Artwork content generated and stored:", artwork);
      } else if (outcome.status === "failed") {
        console.error("Could not generate artwork content:", outcome.error);
      }
    }
  }

  const { user, isGuest } = await getViewer();

  let favorite = false;

  if (user) {
    const favoriteResult = await isFavorited(supabase, {
      userId: user.id,
      artworkId: artwork.id,
    });

    if (favoriteResult.ok) {
      favorite = favoriteResult.data;
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm">
        <Link
          href="/explore"
          className="text-muted-foreground hover:text-foreground"
        >
          Explore
        </Link>
        <span aria-hidden="true" className="mx-2 text-muted-foreground">
          /
        </span>
        <span aria-current="page">{artwork.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-muted">
          <ArtworkImage
            src={artwork.imageUrl}
            alt={artwork.imageAltText ?? artwork.title}
            sizes="(min-width: 1024px) 50vw, 100vw"
            priority
          />
        </div>

        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {artwork.title}
          </h1>

          <p className="mt-3 text-lg text-muted-foreground">
            {artwork.artist?.name ?? "Unknown artist"}
            {artwork.yearCreated ? ` · ${artwork.yearCreated}` : ""}
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            {artwork.medium ? (
              <div>
                <dt className="text-muted-foreground">Medium</dt>
                <dd>{artwork.medium}</dd>
              </div>
            ) : null}

            {artwork.dimensions ? (
              <div>
                <dt className="text-muted-foreground">Dimensions</dt>
                <dd>{artwork.dimensions}</dd>
              </div>
            ) : null}

            {artwork.movement ? (
              <div>
                <dt className="text-muted-foreground">Movement</dt>
                <dd>{artwork.movement.name}</dd>
              </div>
            ) : null}

            {artwork.museumName ? (
              <div>
                <dt className="text-muted-foreground">Collection</dt>
                <dd>
                  {artwork.museumUrl ? (
                    <a
                      href={artwork.museumUrl}
                      className="underline underline-offset-4 hover:text-primary"
                      rel="noreferrer noopener"
                      target="_blank"
                    >
                      {artwork.museumName}
                    </a>
                  ) : (
                    artwork.museumName
                  )}
                </dd>
              </div>
            ) : null}
          </dl>

          {artwork.description ? (
            <p className="mt-6 leading-7">{artwork.description}</p>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {artwork.lesson ? (
              <Link
                href={`/lessons/${artwork.lesson.id}/intro`}
                className={buttonVariants()}
              >
                Start the lesson · {artwork.lesson.estimatedMinutes} min
              </Link>
            ) : (
              <Badge variant="secondary">Lesson coming soon</Badge>
            )}

            <FavoriteButton
              artworkId={artwork.id}
              isFavorite={favorite}
              isAuthenticated={!isGuest}
            />
          </div>

          {artwork.artist?.biography ? (
            <div className="mt-8 border-t border-border pt-6">
              <h2 className="font-serif text-lg font-semibold">
                About {artwork.artist.name}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {artwork.artist.biography}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {artwork.imageLicense ||
      artwork.imageAttribution ||
      artwork.imageSource ? (
        <footer className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground">
          {artwork.imageAttribution ? <p>{artwork.imageAttribution}</p> : null}
          {artwork.imageSource ? <p>Source: {artwork.imageSource}</p> : null}
          {artwork.imageLicense ? <p>Rights: {artwork.imageLicense}</p> : null}
        </footer>
      ) : null}
    </div>
  );
}
