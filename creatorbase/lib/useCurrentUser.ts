"use client";

import { useEffect, useState } from "react";
import { getCurrentUser } from "./storage";
import type { User } from "./types";

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    function load() {
      getCurrentUser().then((u) => {
        if (active) {
          setUser(u);
          setLoading(false);
        }
      });
    }
    load();
    window.addEventListener("creatorbase:user-changed", load);
    return () => {
      active = false;
      window.removeEventListener("creatorbase:user-changed", load);
    };
  }, []);

  return { user, loading };
}
