/**
 * Public Supabase configuration shared by the browser and server clients.
 *
 * Next.js only exposes variables prefixed with `NEXT_PUBLIC_` to browser code,
 * and only when they are read statically. That is why the variable names appear
 * literally here instead of being assembled from a computed key.
 */

export type SupabaseEnv = {
  url: string;
  publishableKey: string;
};

export class MissingSupabaseEnvError extends Error {
  readonly missing: readonly string[];

  constructor(missing: readonly string[]) {
    super(
      `Missing Supabase environment variable(s): ${missing.join(", ")}. ` +
        "Copy .env.example to .env.local and fill in the values from the " +
        "Supabase dashboard.",
    );
    this.name = "MissingSupabaseEnvError";
    this.missing = missing;
  }
}

/**
 * Read and validate the public Supabase credentials.
 *
 * Throws {@link MissingSupabaseEnvError} when a value is absent so that a
 * misconfigured environment fails with an actionable message instead of
 * sending `undefined` to the Supabase API.
 */
export function getSupabaseEnv(): SupabaseEnv {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    const missing: string[] = [];

    if (!url) {
      missing.push("NEXT_PUBLIC_SUPABASE_URL");
    }

    if (!publishableKey) {
      missing.push("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
    }

    throw new MissingSupabaseEnvError(missing);
  }

  return { url, publishableKey };
}
