"use client";

import { useCallback, useSyncExternalStore } from "react";
import { getFavoriteIds, toggleFavoriteId } from "./storage";

const EMPTY: string[] = [];
let cached: string[] = EMPTY;

function subscribe(callback: () => void) {
  window.addEventListener("eventbase:favorites-changed", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("eventbase:favorites-changed", callback);
    window.removeEventListener("storage", callback);
  };
}

/** Returns a stable array reference until the saved supplier ids actually change. */
function getSnapshot(): string[] {
  const next = getFavoriteIds();
  if (next.length !== cached.length || next.some((id, i) => id !== cached[i])) {
    cached = next;
  }
  return cached;
}

function getServerSnapshot(): string[] {
  return EMPTY;
}

export function useFavorites() {
  const favorites = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = useCallback((profileId: string) => {
    toggleFavoriteId(profileId);
  }, []);

  const isFavorite = useCallback((profileId: string) => favorites.includes(profileId), [favorites]);

  return { favorites, isFavorite, toggle, ready: true };
}
