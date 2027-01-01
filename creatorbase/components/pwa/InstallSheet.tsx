"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { EllipsisVertical, Share, SquarePlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { InstallPromptEvent } from "./PwaProvider";

const SHOW_AFTER_MS = 1500;
const DISMISSED_KEY = "creatorbase:install-dismissed";
const PHONE_OR_TABLET = "(max-width: 767px), (pointer: coarse) and (max-width: 1024px)";

type Method = "prompt" | "ios" | "android" | "in-app";

function isInstalled() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function detectMethod(): Method | null {
  if (window.__installPrompt) return "prompt";
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac, so touch support is what tells them apart.
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  if ((ios || android) && /FBAN|FBAV|Instagram|Line\/|; wv\)/.test(ua)) return "in-app";
  if (ios) return "ios";
  if (android) return "android";
  return null;
}

function dismissedThisVisit() {
  try {
    return sessionStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

const MANUAL_STEPS: Record<Exclude<Method, "prompt">, { icon: typeof Share; text: string }[]> = {
  ios: [
    { icon: Share, text: "Tap Share. If you don't see it, open the browser's ••• menu first." },
    { icon: SquarePlus, text: "Choose Add to Home Screen, then tap Add." },
  ],
  android: [
    { icon: EllipsisVertical, text: "Open the browser menu." },
    { icon: SquarePlus, text: "Choose Install app or Add to Home screen." },
  ],
  "in-app": [
    { icon: EllipsisVertical, text: "Open this app's menu and choose to open the page in your browser." },
    { icon: SquarePlus, text: "Then add CreatorBase to your home screen from there." },
  ],
};

export function InstallSheet() {
  const [method, setMethod] = useState<Method | null>(null);
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isInstalled() || dismissedThisVisit() || !window.matchMedia(PHONE_OR_TABLET).matches) return;
    const update = () => setMethod(detectMethod());
    let ready = false;
    const timer = setTimeout(() => {
      ready = true;
      update();
    }, SHOW_AFTER_MS);
    const onPrompt = () => {
      if (ready && !dismissedThisVisit()) update();
    };
    const onInstalled = () => setMethod(null);
    window.addEventListener("installpromptready", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("installpromptready", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const open = method !== null;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    sheet.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") return dismiss();
      if (e.key !== "Tab" || !sheet.current) return;
      const buttons = sheet.current.querySelectorAll<HTMLElement>("button");
      const [first, last] = [buttons[0], buttons[buttons.length - 1]];
      const atStart = document.activeElement === first || document.activeElement === sheet.current;
      if (e.shiftKey ? atStart : document.activeElement === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus({ preventScroll: true });
    };
  }, [open]);

  function dismiss() {
    try {
      sessionStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // Storage can be blocked. The sheet then simply returns on the next page load.
    }
    setMethod(null);
  }

  async function install() {
    const prompt: InstallPromptEvent | undefined = window.__installPrompt;
    window.__installPrompt = undefined; // The browser allows each prompt to be used once.
    dismiss();
    await prompt?.prompt().catch(() => {});
  }

  return (
    <AnimatePresence>
      {method && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45"
          onClick={dismiss}
        >
          <motion.div
            ref={sheet}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-title"
            aria-describedby="install-body"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-bg-surface px-6 pt-6 pb-6 outline-none"
          >
            <div className="flex items-center gap-4">
              <Image
                src="/icons/icon-192.png"
                alt=""
                width={56}
                height={56}
                unoptimized
                className="h-14 w-14 shrink-0 rounded-2xl border border-border-subtle"
              />
              <div>
                <h2 id="install-title" className="font-display text-xl font-semibold tracking-tight">
                  Install CreatorBase
                </h2>
                <p id="install-body" className="mt-0.5 text-sm leading-relaxed text-ink-secondary">
                  Open it from your home screen, full screen, like any other app.
                </p>
              </div>
            </div>

            {method === "prompt" ? (
              <div className="mt-6 grid gap-2">
                <Button variant="violet" size="lg" className="min-h-12 w-full" onClick={install}>
                  Install app
                </Button>
                <Button variant="ghost" size="lg" className="min-h-12 w-full" onClick={dismiss}>
                  Not now
                </Button>
              </div>
            ) : (
              <>
                <ol className="mt-6 border-t border-border-subtle">
                  {MANUAL_STEPS[method].map(({ icon: Icon, text }) => (
                    <li key={text} className="flex items-center gap-4 border-b border-border-subtle py-3.5 text-[15px]">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-signal-violet-tint text-signal-violet">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      {text}
                    </li>
                  ))}
                </ol>
                <Button size="lg" className="mt-6 min-h-12 w-full" onClick={dismiss}>
                  Got it
                </Button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
