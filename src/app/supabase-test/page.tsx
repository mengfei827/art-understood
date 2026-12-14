import { Suspense } from "react";

import { ErrorState } from "@/components/common/error-state";
import { LoadingState } from "@/components/common/loading-state";
import { createClient } from "@/lib/supabase/server";
import { listArtworks } from "@/services/artworks";

/**
 * Temporary diagnostic route: proves that Next.js can reach the Supabase
 * project with the configured public credentials. Remove before launch.
 */
export default function SupabaseTestPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense fallback={<LoadingState label="Connecting to Supabase..." />}>
        <SupabaseTestContent />
      </Suspense>
    </div>
  );
}

async function SupabaseTestContent() {
  const result = await readArtworks();

  if (!result.ok) {
    return (
      <ErrorState title="Supabase connection failed" message={result.error} />
    );
  }

  const artworks = result.data;

  return (
    <>
      <h1 className="font-serif text-3xl font-semibold">
        Supabase connection successful
      </h1>

      <p className="mt-3 text-muted-foreground">
        Your Next.js application can read data from Supabase.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Artworks</h2>

      <ul className="mt-4 space-y-3">
        {artworks.map((artwork) => (
          <li
            key={artwork.id}
            className="rounded-lg border border-border bg-card p-4 shadow-sm"
          >
            <p className="font-medium">{artwork.title}</p>
            <p className="text-sm text-muted-foreground">
              {artwork.artist?.name ?? "Unknown artist"}
            </p>
          </li>
        ))}
      </ul>

      {artworks.length === 0 && (
        <p className="mt-4 text-muted-foreground">No artworks found yet.</p>
      )}
    </>
  );
}

/**
 * Read a few artworks, converting both configuration errors and unexpected
 * failures into the same result shape the UI already handles.
 */
async function readArtworks() {
  try {
    const supabase = await createClient();

    return await listArtworks(supabase, { limit: 5 });
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
