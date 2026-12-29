"use server";

import type { GuestMigrationResult } from "@/lib/guest/action-types";
import { guestProgressStoreSchema } from "@/lib/guest/progress";
import { getCurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { migrateGuestProgress } from "@/services/progress-migration";

/**
 * Copy a guest's locally stored lesson progress into their account.
 *
 * The client only clears its local copy after this reports `migrated`. The
 * service merges with any existing server row, so calling it more than once
 * never loses progress or creates duplicates.
 */
export async function migrateGuestProgressAction(
  payload: unknown,
): Promise<GuestMigrationResult> {
  const parsed = guestProgressStoreSchema.safeParse(payload);

  if (!parsed.success) {
    return { status: "error", message: "Invalid guest progress data" };
  }

  if (parsed.data.entries.length === 0) {
    return { status: "skipped" };
  }

  const user = await getCurrentUser();

  if (!user) {
    return { status: "unauthenticated" };
  }

  const supabase = await createClient();
  const result = await migrateGuestProgress(
    supabase,
    user.id,
    parsed.data.entries,
  );

  if (!result.ok) {
    return { status: "error", message: result.error };
  }

  return {
    status: "migrated",
    migratedLessonIds: result.data.migratedLessonIds,
  };
}
