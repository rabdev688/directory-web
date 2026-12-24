"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, PawPrint, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useCurrentUser } from "@/lib/useCurrentUser";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useCurrentUser();

  const links = [
    { href: "/directory", label: "Find Care" },
    { href: "/faq", label: "Pet Owner FAQ" },
    { href: "/about", label: "About" },
  ];
  const roleLink =
    user?.role === "provider"
      ? { href: "/dashboard", label: "My Dashboard" }
      : user?.role === "admin"
        ? { href: "/admin", label: "Care Team" }
        : user?.role === "customer"
          ? { href: "/account", label: "My Account" }
          : null;

  return (
    <header className="sticky top-0 z-40 border-b border-sand-surface/70 bg-bg-base/90 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-[1320px] items-center justify-between px-6">
        <Link href="/" className="font-display flex items-center gap-2 text-xl font-semibold text-ink-primary">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-coral-deep text-white">
            <PawPrint className="h-4.5 w-4.5" />
          </span>
          PetConnect
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-semibold text-ink-secondary transition-colors hover:text-ink-primary">
              {l.label}
            </Link>
          ))}
          {roleLink && (
            <Link href={roleLink.href} className="text-sm font-semibold text-ink-secondary transition-colors hover:text-ink-primary">
              {roleLink.label}
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!user || user.role === "visitor" ? (
            <Link href="/signin" className="text-sm font-semibold text-ink-secondary hover:text-ink-primary">
              Sign in
            </Link>
          ) : null}
          <Link href={user?.role === "provider" ? "/dashboard" : "/register?type=provider"}>
            <Button size="sm">{user?.role === "provider" ? "My Dashboard" : "List Your Practice"}</Button>
          </Link>
        </div>

        <button
          className="rounded-full p-2 text-ink-primary hover:bg-sand-surface md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden border-t border-sand-surface bg-bg-base md:hidden"
            aria-label="Mobile navigation"
          >
            <div className="mx-auto flex max-w-[1320px] flex-col gap-1 px-6 py-4">
              {[...links, ...(roleLink ? [roleLink] : [])].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-2xl px-4 py-3 text-sm font-semibold text-ink-primary hover:bg-sand-surface"
                >
                  {l.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-sand-surface pt-3">
                {!user || user.role === "visitor" ? (
                  <Link
                    href="/signin"
                    onClick={() => setOpen(false)}
                    className="rounded-2xl px-4 py-3 text-sm font-semibold text-ink-secondary hover:bg-sand-surface"
                  >
                    Sign in
                  </Link>
                ) : null}
                <Link href={user?.role === "provider" ? "/dashboard" : "/register?type=provider"} onClick={() => setOpen(false)}>
                  <Button className="w-full">{user?.role === "provider" ? "My Dashboard" : "List Your Practice"}</Button>
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
