import { GuestProgressMigrator } from "@/components/guest/guest-progress-migrator";
import { getCurrentUser } from "@/lib/auth/session";

/**
 * Rendered in the root layout inside a Suspense boundary. Does nothing for
 * guests; for a signed-in user it mounts the client migrator.
 */
export async function GuestProgressMigration() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  return <GuestProgressMigrator />;
}
