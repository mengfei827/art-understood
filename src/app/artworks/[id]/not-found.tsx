import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export default function ArtworkNotFound() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-20 text-center sm:px-6">
      <p className="text-sm font-medium tracking-[0.25em] text-primary uppercase">
        Not found
      </p>

      <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight">
        We couldn&apos;t find that artwork
      </h1>

      <p className="mt-3 text-muted-foreground">
        The link may be out of date, or the artwork is no longer available.
      </p>

      <Link href="/explore" className={cn(buttonVariants(), "mt-8")}>
        Browse the collection
      </Link>
    </div>
  );
}
