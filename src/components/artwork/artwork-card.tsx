import Link from "next/link";

import { ArtworkImage } from "@/components/artwork/artwork-image";
import { Card } from "@/components/ui/card";
import type { ArtworkCard as ArtworkCardData } from "@/types/domain";

export type ArtworkCardProps = {
  artwork: ArtworkCardData;
  /** Set true for the first screenful so those images are not lazy-loaded. */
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
          <ArtworkImage
            src={artwork.imageUrl}
            alt={artwork.imageAltText ?? artwork.title}
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="transition-transform duration-300 group-hover:scale-105"
          />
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
