"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { createPortal } from "react-dom";
import { getUsers, setCurrentUserId } from "@/lib/storage";
import { useCurrentUser } from "@/lib/useCurrentUser";
import type { User } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { useToast } from "@/components/ui/Toast";
import { Logo } from "@/components/layout/Logo";

const WORKSPACE_LABELS: Record<User["role"], string> = {
  visitor: "",
  customer: "Brand workspace",
  provider: "Creator workspace",
  admin: "Trust & Safety workspace",
};

export function SignInModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [users, setUsers] = useState<User[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const { user } = useCurrentUser();
  const { show } = useToast();

  useEffect(() => {
    if (open) getUsers().then((u) => setUsers(u.filter((x) => x.role !== "visitor")));
  }, [open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  function handleSelect(u: User) {
    setSelected(u.id);
    setCurrentUserId(u.id);
    show(`Signed in as ${u.name}.`);
    setTimeout(() => {
      setSelected(null);
      onClose();
    }, 450);
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Sign in to CreatorBase"
          >
            <div className="border-b border-border-subtle px-6 pb-5 pt-6">
              <Logo />
              <h2 className="font-display mt-4 text-xl font-semibold tracking-tight">Sign in to CreatorBase</h2>
              <p className="mt-1 text-sm text-ink-secondary">Choose an account to continue to your workspace.</p>
            </div>

            <div className="p-3">
              {users.map((u) => {
                const active = selected === u.id;
                const isCurrent = user?.id === u.id;
                return (
                  <button
                    key={u.id}
                    onClick={() => handleSelect(u)}
                    disabled={!!selected}
                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-bg-base disabled:opacity-60"
                  >
                    <Avatar name={u.name} size="md" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-ink-primary">{u.name}</span>
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-signal-teal-tint px-1.5 py-0.5 text-[10px] font-semibold text-[#0b8f80]">
                            <Check className="h-2.5 w-2.5" /> Active
                          </span>
                        )}
                      </span>
                      <span className="block truncate text-xs text-ink-secondary">{u.email}</span>
                      <span className="mt-0.5 block text-[11px] font-medium uppercase tracking-wider text-ink-tertiary">
                        {WORKSPACE_LABELS[u.role]}
                      </span>
                    </span>
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full border transition-all ${
                        active
                          ? "border-ink-primary bg-ink-primary text-white"
                          : "border-border-subtle text-ink-tertiary group-hover:border-ink-primary/30 group-hover:text-ink-primary"
                      }`}
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 border-t border-border-subtle bg-bg-base px-6 py-3.5 text-[11px] text-ink-secondary">
              <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 text-[#0b8f80]" />
              <span>
                Protected by single sign-on. By continuing you agree to our Terms of Service and Privacy Policy.
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
