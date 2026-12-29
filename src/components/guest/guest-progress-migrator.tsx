"use client";

import { useEffect } from "react";

import { migrateGuestProgressAction } from "@/lib/guest/actions";
import {
  clearGuestProgress,
  getBrowserStorage,
  readGuestProgress,
} from "@/lib/guest/storage";

/**
 * Runs for a signed-in user: if this browser still holds guest progress, send
 * it to the server and remove it only after the migration succeeds.
 */
export function GuestProgressMigrator() {
  useEffect(() => {
    const storage = getBrowserStorage();

    if (!storage) {
      return;
    }

    const store = readGuestProgress(storage);

    if (store.entries.length === 0) {
      return;
    }

    let cancelled = false;

    migrateGuestProgressAction(store)
      .then((result) => {
        if (!cancelled && result.status === "migrated") {
          clearGuestProgress(storage);
        }
      })
      .catch(() => {
        // Keep the local copy; the next page load will retry.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
