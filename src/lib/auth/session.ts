import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

/**
 * The signed-in user, verified against Supabase Auth.
 *
 * `getUser()` asks the Auth service rather than trusting the cookie, so it is
 * safe to use for access decisions.
 */
export async function getCurrentUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    return null;
  }

  return data.user;
}

/** Name to show in the header: the profile's display name, else the email. */
export function getUserDisplayName(
  user: {
    email?: string | null;
    user_metadata?: Record<string, unknown> | null;
  } | null,
): string {
  const displayName = user?.user_metadata?.display_name;

  if (typeof displayName === "string" && displayName.trim() !== "") {
    return displayName.trim();
  }

  return user?.email ?? "Account";
}

/**
 * For protected pages: returns the user, or sends a guest to the login page and
 * back to `nextPath` afterwards.
 */
export async function requireUser(nextPath: string) {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  return user;
}
