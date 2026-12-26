"use client";

import { useEffect } from "react";
import { getCurrentUserId, getSession, setCurrentUserId } from "@/lib/storage";

const VISITOR_ID = "user-visitor-1";
const isProd = process.env.NODE_ENV === "production";

export function VisitorReset() {
  useEffect(() => {
    if (isProd && getSession()) return;
    if (getCurrentUserId() !== VISITOR_ID) {
      setCurrentUserId(VISITOR_ID);
    }
  }, []);

  return null;
}
