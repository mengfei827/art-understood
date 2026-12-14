"use client";

import Image from "next/image";
import { useState } from "react";

import { cn } from "@/lib/utils/cn";

export type ArtworkImageProps = {
  src: string | null;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  fallbackLabel?: string;
};

/**
 * Artwork image that degrades to a labelled placeholder when the URL is missing
 * or the remote image fails to load.
 *
 * The parent element must be positioned (`relative`) because next/image fills it.
 */
export function ArtworkImage({
  src,
  alt,
  sizes = "100vw",
  priority = false,
  className,
  fallbackLabel = "Image unavailable",
}: ArtworkImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted px-4 text-center text-sm text-muted-foreground">
        {fallbackLabel}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={cn("object-cover", className)}
      onError={() => setFailed(true)}
    />
  );
}
