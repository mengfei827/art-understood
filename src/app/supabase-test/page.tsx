import { Suspense } from "react";

import { createClient } from "@/lib/supabase/server";
//import { supabase } from '@/lib/supabase/client';

export default function SupabaseTestPage() {
  return (
    <main className="min-h-screen bg-[#F7F4ED] p-10 text-[#25251F]">
      <Suspense
        fallback={
          <p className="text-[#637568]">Connecting to Supabase...</p>
        }
      >
        <SupabaseTestContent />
      </Suspense>
    </main>
  );
}

async function SupabaseTestContent() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("artworks")
    .select("id, title, artist_id, image_source")
    .limit(5);

  if (error) {
    return (
      <>
        <h1 className="text-2xl font-semibold">
          Supabase connection failed
        </h1>
        <p className="mt-4 text-red-600">{error.message}</p>
      </>
    );
  }

  return (
    <>
      <h1 className="text-3xl font-semibold">
        Supabase Connection Successful!
      </h1>

      <p className="mt-3 text-[#637568]">
        Your Next.js application can read data from Supabase.
      </p>

      <h2 className="mt-8 text-xl font-semibold">
        Artworks
      </h2>

      <ul className="mt-4 space-y-3">
        {data?.map((artwork) => (
          <li
            key={artwork.id}
            className="rounded-lg bg-white p-4 shadow-sm"
          >
            <p className="font-medium">{artwork.title}</p>
            <p className="text-sm text-gray-600">
              {artwork.image_source}
            </p>
          </li>
        ))}
      </ul>

      {data?.length === 0 && (
        <p className="mt-4">No artworks found yet.</p>
      )}
    </>
  );
}
