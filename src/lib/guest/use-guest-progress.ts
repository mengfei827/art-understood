"use client";

import { useSyncExternalStore } from "react";

import {
  emptyGuestProgress,
  GUEST_PROGRESS_STORAGE_KEY,
  guestProgressStoreSchema,
  type GuestProgressStore,
} from "./progress";

const EMPTY_STORE: GuestProgressStore = emptyGuestProgress();

let cachedRaw: string | null | undefined;
let cachedStore: GuestProgressStore = EMPTY_STORE;

/** Read and parse the stored value, cached by its raw string for a stable snapshot. */
function readSnapshot(): GuestProgressStore {
  let raw: string | null = null;

  try {
    raw = window.localStorage.getItem(GUEST_PROGRESS_STORAGE_KEY);
  } catch {
    raw = null;
  }

  if (raw === cachedRaw) {
    return cachedStore;
  }

  cachedRaw = raw;

  if (!raw) {
    cachedStore = EMPTY_STORE;
    return cachedStore;
  }

  try {
    const parsed = guestProgressStoreSchema.safeParse(JSON.parse(raw));
    cachedStore = parsed.success ? parsed.data : EMPTY_STORE;
  } catch {
    cachedStore = EMPTY_STORE;
  }

  return cachedStore;
}

function getServerSnapshot(): GuestProgressStore {
  return EMPTY_STORE;
}

function subscribe(onChange: () => void): () => void {
  // Another tab changed the store.
  const onStorage = (event: StorageEvent) => {
    if (event.key === GUEST_PROGRESS_STORAGE_KEY || event.key === null) {
      onChange();
    }
  };

  window.addEventListener("storage", onStorage);

  return () => window.removeEventListener("storage", onStorage);
}

/**
 * Reactive read of the guest progress store. The server snapshot is empty, so
 * server rendering and the first hydration pass agree; the browser value is
 * read immediately after.
 */
export function useGuestProgressStore(): GuestProgressStore {
  return useSyncExternalStore(subscribe, readSnapshot, getServerSnapshot);
}
