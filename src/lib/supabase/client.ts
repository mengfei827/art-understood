"use client";

import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "@/types/database.types";

import { getSupabaseEnv } from "./env";

/**
 * Supabase client for Client Components and other browser-side code.
 *
 * `createBrowserClient` memoises one instance per URL and key, so calling this
 * from several components does not create several clients or several auth
 * listeners. Server-side code must use `@/lib/supabase/server` instead.
 */
export function createClient() {
  const { url, publishableKey } = getSupabaseEnv();

  return createBrowserClient<Database>(url, publishableKey);
}
