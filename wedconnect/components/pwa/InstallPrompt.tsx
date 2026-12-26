"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

const DISMISS_KEY = "wedconnect:install-prompt-dismissed";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isIos() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function isInStandaloneMode() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosInstructions, setShowIosInstructions] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (isInStandaloneMode()) return;
    if (localStorage.getItem(DISMISS_KEY) === "1") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration-safe: localStorage/UA are unavailable during SSR
    setDismissed(false);
    if (isIos()) setShowIosInstructions(true);

    function handleBeforeInstallPrompt(e: Event) {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    }
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    function handleAppInstalled() {
      setDismissed(true);
      setDeferredPrompt(null);
    }
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (dismissed) return null;
  if (!deferredPrompt && !isIos()) return null;

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  }

  async function install() {
    if (!deferredPrompt) {
      setShowIosInstructions(true);
      return;
    }
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted" || outcome === "dismissed") {
      setDeferredPrompt(null);
      dismiss();
    }
  }

  return (
    <div className="fixed bottom-24 right-5 z-[90] max-w-[280px] rounded-2xl border border-champagne-accent/30 bg-bg-surface p-4 text-sm shadow-lg">
      <button onClick={dismiss} aria-label="Dismiss" className="absolute right-3 top-3 text-ink-secondary hover:text-ink-primary">
        <X className="h-3.5 w-3.5" />
      </button>

      {showIosInstructions ? (
        <div className="pr-4">
          <p className="font-medium text-ink-primary">Install WedConnect</p>
          <p className="mt-1.5 flex items-center gap-1 text-ink-secondary">
            Tap <Share className="inline h-3.5 w-3.5" /> Share, then &quot;Add to Home Screen&quot;.
          </p>
        </div>
      ) : (
        <div className="pr-4">
          <p className="font-medium text-ink-primary">Install WedConnect</p>
          <p className="mt-1 text-ink-secondary">Add it to your home screen for quick access.</p>
          <button
            onClick={install}
            className="mt-3 flex items-center gap-2 rounded-full bg-champagne-accent px-4 py-2 text-xs font-semibold text-white hover:bg-champagne-accent-hover"
          >
            <Download className="h-3.5 w-3.5" />
            Install app
          </button>
        </div>
      )}
    </div>
  );
}
