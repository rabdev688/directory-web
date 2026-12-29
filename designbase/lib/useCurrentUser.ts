"use client";

import { useEffect, useState } from "react";
import type { User } from "./types";
import { getSessionUser } from "./auth";

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const u = await getSessionUser();
      if (active) {
        setUser(u);
        setLoading(false);
      }
    }
    load();
    window.addEventListener("designbase:user-changed", load);
    window.addEventListener("storage", load);
    return () => {
      active = false;
      window.removeEventListener("designbase:user-changed", load);
      window.removeEventListener("storage", load);
    };
  }, []);

  return { user, loading };
}
