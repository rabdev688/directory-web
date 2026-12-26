"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw, X } from "lucide-react";

export function ServiceWorkerRegister() {
  const [updateReady, setUpdateReady] = useState(false);
  const waitingWorkerRef = useRef<ServiceWorker | null>(null);
  const reloadedRef = useRef(false);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((registration) => registration.unregister());
      });
      return;
    }

    function handleWaiting(worker: ServiceWorker | null) {
      if (!worker) return;
      waitingWorkerRef.current = worker;
      setUpdateReady(true);
    }

    navigator.serviceWorker.register("/sw.js").then((reg) => {
      if (reg.waiting && reg.active) handleWaiting(reg.waiting);

      reg.addEventListener("updatefound", () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener("statechange", () => {
          if (installing.state === "installed" && navigator.serviceWorker.controller) {
            handleWaiting(reg.waiting ?? installing);
          }
        });
      });
    });

    function handleControllerChange() {
      if (reloadedRef.current) return;
      reloadedRef.current = true;
      window.location.reload();
    }
    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);

    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
    };
  }, []);

  if (!updateReady) return null;

  function refresh() {
    waitingWorkerRef.current?.postMessage({ type: "SKIP_WAITING" });
  }

  return (
    <div className="fixed bottom-5 left-5 z-[100] flex items-center gap-3 rounded-2xl border border-champagne-accent/30 bg-bg-surface px-4 py-3 text-sm shadow-lg">
      <RefreshCw className="h-4 w-4 text-champagne-accent" />
      <span className="text-ink-primary">New version available.</span>
      <button
        onClick={refresh}
        className="rounded-full bg-champagne-accent px-3 py-1 text-xs font-semibold text-white hover:bg-champagne-accent-hover"
      >
        Refresh
      </button>
      <button
        onClick={() => setUpdateReady(false)}
        aria-label="Dismiss"
        className="text-ink-secondary hover:text-ink-primary"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
