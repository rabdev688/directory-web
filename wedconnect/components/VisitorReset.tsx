"use client";

import { useEffect } from "react";
import { getCurrentUserId, setCurrentUserId } from "@/lib/storage";

const VISITOR_ID = "user-visitor-1";

export function VisitorReset() {
  useEffect(() => {
    if (getCurrentUserId() !== VISITOR_ID) {
      setCurrentUserId(VISITOR_ID);
    }
  }, []);

  return null;
}
