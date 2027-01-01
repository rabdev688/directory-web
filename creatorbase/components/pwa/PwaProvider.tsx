"use client";

import { useEffect } from "react";
import { InstallSheet } from "./InstallSheet";

export interface InstallPromptEvent extends Event {
  prompt: () => Promise<unknown>;
}

declare global {
  interface Window {
    __installPrompt?: InstallPromptEvent;
  }
}

const LOCAL_HOSTS = ["localhost", "127.0.0.1"];

function useServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    // Other projects share localhost, and a worker left there would serve them stale files.
    if (process.env.NODE_ENV !== "production" || LOCAL_HOSTS.includes(location.hostname)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
  }, []);
}

export function PwaProvider() {
  useServiceWorker();
  return <InstallSheet />;
}
