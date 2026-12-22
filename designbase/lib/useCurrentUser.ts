"use client";

import { useEffect, useState } from "react";
import type { User } from "./types";
import { getCurrentUser } from "./storage";

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const u = await getCurrentUser();
      if (active) {
        setUser(u);
        setLoading(false);
      }
    }
    load();
    window.addEventListener("designbase:user-changed", load);
    return () => {
      active = false;
      window.removeEventListener("designbase:user-changed", load);
    };
  }, []);

  return { user, loading };
}
