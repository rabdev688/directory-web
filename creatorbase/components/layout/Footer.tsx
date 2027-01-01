"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Globe } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { useToast } from "@/components/ui/Toast";

const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Platform",
    links: [
      { href: "/directory", label: "Discover creators" },
      { href: "/#features", label: "Vet with data" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#featured", label: "Featured creators" },
    ],
  },
  {
    title: "For creators",
    links: [
      { href: "/onboarding/1", label: "Build your media kit" },
      { href: "/dashboard", label: "Creator dashboard" },
      { href: "/#stories", label: "Partner stories" },
      { href: "/directory", label: "See what brands search" },
    ],
  },
  {
    title: "Explore",
    links: [
      { href: "/#stories", label: "Customer stories" },
      { href: "/#stats", label: "Platform numbers" },
      { href: "/directory?niche=Beauty", label: "Beauty creators" },
      { href: "/directory?niche=Gaming", label: "Gaming creators" },
    ],
  },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const { show } = useToast();

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) {
      show("Enter a valid email address.", "error");
      return;
    }
    setSubscribed(true);
    setEmail("");
    show("You're on the list — the briefing lands every Thursday.");
  }

  return (
    <footer className="border-t border-border-subtle bg-bg-surface">
      <div className="mx-auto max-w-[1400px] px-6 pb-10 pt-16">
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-secondary">
              The creator directory built for brands that measure. Real audience data, honest rate cards, one place to
              start the conversation.
            </p>

            <form onSubmit={handleSubscribe} className="mt-6 max-w-sm">
              <p className="text-xs font-semibold text-ink-primary">The weekly creator briefing</p>
              <div className="mt-2 flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@brand.com"
                  aria-label="Email address"
                  className="w-full rounded-lg border border-border-subtle bg-bg-base px-3.5 py-2.5 text-sm outline-none transition-all placeholder:text-ink-tertiary focus:border-signal-violet focus:bg-bg-surface focus:ring-4 focus:ring-signal-violet/10"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="flex h-[42px] w-[42px] flex-shrink-0 items-center justify-center rounded-lg bg-ink-primary text-white transition-all hover:-translate-y-px hover:bg-ink-primary/90"
                >
                  {subscribed ? <Check className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                </button>
              </div>
              <p className="mt-2 text-[11px] text-ink-tertiary">No spam. Unsubscribe in one click.</p>
            </form>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="eyebrow mb-4 text-ink-primary">{col.title}</p>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink-secondary transition-colors hover:text-ink-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-border-subtle pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-secondary">© 2026 CreatorBase, Inc. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5 text-xs text-ink-secondary">
            <span className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5" /> Toronto, Canada
            </span>
            <span className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
              </span>
              All systems operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
