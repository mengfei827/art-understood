import { AuthMenuView } from "@/components/layout/auth-menu-view";
import { getCurrentUser } from "@/lib/auth/session";

/**
 * Header account area. Reads the session, so it is rendered inside a Suspense
 * boundary in the site header and streams in after the static shell.
 */
export async function AuthMenu() {
  const user = await getCurrentUser();

  return <AuthMenuView user={user} />;
}
