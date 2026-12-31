"use client";

import { useEffect, useState } from "react";
import { getCurrentUserId, getUsers } from "./storage";
import type { User } from "./types";

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getUsers()
      .then((users) => {
        if (cancelled) return;
        const id = getCurrentUserId();
        setUser(users.find((u) => u.id === id) ?? null);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    const handler = () => {
      setLoading(true);
      setReloadKey((k) => k + 1);
    };
    window.addEventListener("eventbase:user-changed", handler);
    return () => window.removeEventListener("eventbase:user-changed", handler);
  }, []);

  return { user, loading };
}
