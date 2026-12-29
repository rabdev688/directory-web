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
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (isInStandaloneMode()) return;
    if (localStorage.getItem(DISMISS_KEY) === "1") return;

    const mobileQuery = window.matchMedia("(max-width: 640px)");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration-safe: matchMedia/localStorage/UA are unavailable during SSR
    setIsMobile(mobileQuery.matches);
    function handleViewportChange(e: MediaQueryListEvent) {
      setIsMobile(e.matches);
    }
    mobileQuery.addEventListener("change", handleViewportChange);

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
      mobileQuery.removeEventListener("change", handleViewportChange);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (dismissed || !isMobile) return null;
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
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-ink-primary/40 p-0 backdrop-blur-[2px] sm:hidden"
      onClick={dismiss}
      role="dialog"
      aria-modal="true"
      aria-label="Install WedConnect"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md animate-[slide-up_0.25s_ease-out] rounded-t-3xl border border-champagne-accent/20 bg-bg-surface p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-xl"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border-card" />

        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-champagne-tint">
            <Download className="h-5 w-5 text-champagne-accent" />
          </div>
          <div className="min-w-0 flex-1 pt-0.5">
            <p className="font-display text-lg font-medium text-ink-primary">Install WedConnect</p>
            {showIosInstructions ? (
              <p className="mt-1 text-sm leading-snug text-ink-secondary">
                Tap <Share className="inline h-3.5 w-3.5 align-[-2px]" aria-hidden /> Share, then &quot;Add to Home Screen&quot;.
              </p>
            ) : (
              <p className="mt-1 text-sm leading-snug text-ink-secondary">Add it to your home screen for quick, full-screen access.</p>
            )}
          </div>
          <button onClick={dismiss} aria-label="Dismiss" className="shrink-0 rounded-full p-1 text-ink-secondary hover:text-champagne-accent">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex gap-3">
          <button
            onClick={dismiss}
            className="flex-1 rounded-full border border-border-card px-4 py-2.5 text-sm font-medium text-ink-secondary hover:border-champagne-accent/40 hover:text-ink-primary"
          >
            Not now
          </button>
          {!showIosInstructions && (
            <button
              onClick={install}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-champagne-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-champagne-accent-hover"
            >
              <Download className="h-4 w-4" />
              Install app
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
