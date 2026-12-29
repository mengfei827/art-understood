import { getCurrentUser } from "./session";

/**
 * Identify the viewer as either a signed-in user or a guest.
 *
 * Guests are visitors without a Supabase session; public pages render for
 * both, and only the guest-specific progress features need this distinction.
 */
export async function getViewer() {
  const user = await getCurrentUser();

  return { user, isGuest: user === null };
}
