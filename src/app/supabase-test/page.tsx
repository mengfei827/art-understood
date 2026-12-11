import { Suspense } from "react";

import { listArtworks } from "@/lib/supabase/queries";
import { createClient } from "@/lib/supabase/server";

/**
 * Temporary diagnostic route: proves that Next.js can reach the Supabase
 * project with the configured public credentials. Remove before launch.
 */
export default function SupabaseTestPage() {
  return (
    <main className="min-h-screen bg-[#F7F4ED] p-10 text-[#25251F]">
      <Suspense
        fallback={<p className="text-[#637568]">Connecting to Supabase...</p>}
      >
        <SupabaseTestContent />
      </Suspense>
    </main>
  );
}

async function SupabaseTestContent() {
  const result = await readArtworks();

  if (!result.ok) {
    return (
      <>
        <h1 className="text-2xl font-semibold">Supabase connection failed</h1>
        <p className="mt-4 text-red-600">{result.error}</p>
      </>
    );
  }

  const artworks = result.data;

  return (
    <>
      <h1 className="text-3xl font-semibold">
        Supabase Connection Successful!
      </h1>

      <p className="mt-3 text-[#637568]">
        Your Next.js application can read data from Supabase.
      </p>

      <h2 className="mt-8 text-xl font-semibold">Artworks</h2>

      <ul className="mt-4 space-y-3">
        {artworks.map((artwork) => (
          <li key={artwork.id} className="rounded-lg bg-white p-4 shadow-sm">
            <p className="font-medium">{artwork.title}</p>
            <p className="text-sm text-gray-600">
              {artwork.artists?.name ?? "Unknown artist"}
            </p>
          </li>
        ))}
      </ul>

      {artworks.length === 0 && <p className="mt-4">No artworks found yet.</p>}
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
