import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";

import type { Database } from "@/types/database.types";

import { getSupabaseEnv } from "./env";

/**
 * Supabase client for Server Components, Server Actions, and Route Handlers.
 *
 * Create one client per request: it reads the request cookies so that the
 * caller's session is available, and it writes refreshed auth cookies back
 * when the route allows it.
 *
 * `setAll` is wrapped in a try/catch because Server Components are not allowed
 * to write cookies. The session refresh is handled by the Next.js proxy once
 * authentication is implemented.
 */
export async function createClient() {
  await io();

  const cookieStore = await cookies();
  const { url, publishableKey } = getSupabaseEnv();

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot write cookies; ignore and let the
          // proxy refresh the session on the next request.
        }
      },
    },
  });
}
