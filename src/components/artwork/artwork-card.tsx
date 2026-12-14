import Image from "next/image";
import Link from "next/link";

import { Card } from "@/components/ui/card";
import type { ArtworkCard as ArtworkCardData } from "@/types/domain";

export type ArtworkCardProps = {
  artwork: ArtworkCardData;
  /** Set false for the first screenful so the hero image is not lazy-loaded. */
  priority?: boolean;
};

/** Artwork tile used by Explore and Collection. */
export function ArtworkCard({ artwork, priority = false }: ArtworkCardProps) {
  return (
    <Card className="overflow-hidden">
      <Link
        href={`/artworks/${artwork.id}`}
        className="group block rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <div className="relative aspect-[4/3] bg-muted">
          {artwork.imageUrl ? (
            <Image
              src={artwork.imageUrl}
              alt={artwork.imageAltText ?? artwork.title}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-4 text-center text-sm text-muted-foreground">
              Image unavailable
            </div>
          )}
        </div>

        <div className="space-y-1 p-4">
          <h3 className="font-serif text-lg leading-tight font-semibold">
            {artwork.title}
          </h3>
          <p className="text-sm text-muted-foreground">
            {artwork.artist?.name ?? "Unknown artist"}
            {artwork.yearCreated ? ` · ${artwork.yearCreated}` : ""}
          </p>
        </div>
      </Link>
    </Card>
  );
}
