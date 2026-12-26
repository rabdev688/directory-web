"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check, Heart } from "lucide-react";
import { getProfiles, getPlanner, createPlanner, updatePlannerChecklist, getSavedVendorIds } from "@/lib/storage";
import type { PlannerData } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { FieldWrap, Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";

function daysUntil(dateIso: string) {
  const target = new Date(dateIso + "T00:00:00").getTime();
  const diff = Math.ceil((target - Date.now()) / 86400000);
  return diff;
}

export default function PlannerPage() {
  const [planner, setPlanner] = useState<PlannerData | null | undefined>(undefined);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [weddingDate, setWeddingDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration-safe: localStorage is unavailable during SSR
    setPlanner(getPlanner());
    setSavedIds(getSavedVendorIds());
    getProfiles().then(setProfiles);
  }, []);

  useEffect(() => {
    const refresh = () => setSavedIds(getSavedVendorIds());
    window.addEventListener("wedconnect:saved-vendors-changed", refresh);
    return () => window.removeEventListener("wedconnect:saved-vendors-changed", refresh);
  }, []);

  const savedProfiles = useMemo(() => {
    const ids = new Set(savedIds);
    return profiles.filter((p) => ids.has(p.id));
  }, [profiles, savedIds]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const created = createPlanner({ name, email, weddingDate: weddingDate || undefined });
    setPlanner(created);
    setSubmitting(false);
  }

  function toggleItem(itemId: string, done: boolean) {
    updatePlannerChecklist(itemId, done);
    setPlanner((prev) => (prev ? { ...prev, checklist: prev.checklist.map((i) => (i.id === itemId ? { ...i, done } : i)) } : prev));
  }

  if (planner === undefined) {
    return <div className="mx-auto max-w-[1232px] px-6 py-24" />;
  }

  if (planner) {
    const days = planner.weddingDate ? daysUntil(planner.weddingDate) : null;
    const doneCount = planner.checklist.filter((i) => i.done).length;

    return (
      <div className="mx-auto max-w-[1232px] px-6 py-14">
        <p className="eyebrow mb-2 text-champagne-accent">Your planner</p>
        <h1 className="font-display text-4xl font-medium sm:text-5xl">
          Hi {planner.name.split(" ")[0] || "there"}, here&apos;s <span className="italic text-champagne-accent">where things stand</span>.
        </h1>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="card-elegant p-6">
            <p className="text-xs uppercase tracking-wide text-ink-secondary">Countdown</p>
            {days === null ? (
              <p className="mt-2 text-sm text-ink-secondary">Add a wedding date to see your countdown.</p>
            ) : (
              <p className="mt-2 font-display text-3xl font-medium">
                {days > 0 ? `${days} days to go` : days === 0 ? "Today's the day!" : "Congratulations!"}
              </p>
            )}
          </div>
          <div className="card-elegant p-6">
            <p className="text-xs uppercase tracking-wide text-ink-secondary">Checklist</p>
            <p className="mt-2 font-display text-3xl font-medium">
              {doneCount}/{planner.checklist.length} done
            </p>
          </div>
          <div className="card-elegant p-6">
            <p className="text-xs uppercase tracking-wide text-ink-secondary">Saved vendors</p>
            <p className="mt-2 font-display text-3xl font-medium">{savedProfiles.length}</p>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-2">
          <section>
            <h2 className="mb-5 font-display text-2xl font-medium">Your checklist</h2>
            <ul className="divide-y divide-divider">
              {planner.checklist.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id, !item.done)}
                    aria-pressed={item.done}
                    aria-label={item.label}
                    className={cn(
                      "flex h-6 w-6 flex-none items-center justify-center rounded-full border transition-colors",
                      item.done ? "border-success bg-success text-white" : "border-border-input text-transparent",
                    )}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <span className={cn("text-sm", item.done ? "text-ink-secondary line-through" : "text-ink-primary")}>{item.label}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-5 font-display text-2xl font-medium">Saved vendors</h2>
            {savedProfiles.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border-input p-6 text-sm text-ink-secondary">
                You haven&apos;t saved any vendors yet.{" "}
                <Link href="/directory" className="text-champagne-accent hover:underline">
                  Browse the directory
                </Link>{" "}
                and tap the heart on vendors you like.
              </p>
            ) : (
              <div className="space-y-3">
                {savedProfiles.map((p) => (
                  <Link
                    key={p.id}
                    href={`/profile/${p.slug}`}
                    className="flex items-center gap-4 rounded-2xl border border-border-card bg-bg-surface p-3 transition-colors hover:border-champagne-accent"
                  >
                    <div className="relative h-14 w-14 flex-none overflow-hidden rounded-xl">
                      <Image src={p.heroImageUrl} alt={p.name} fill className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-lg font-medium">{p.name}</p>
                      <p className="text-xs text-ink-secondary">{p.category}</p>
                    </div>
                    <Heart className="h-4 w-4 flex-none fill-champagne-accent text-champagne-accent" />
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1232px] px-6 py-14">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-start">
        <div>
          <div className="mb-8 rounded-2xl border border-success-tint bg-success-tint/60 p-5">
            <p className="text-sm text-ink-primary">
              Are you a supplier?{" "}
              <Link href="/onboarding/1" className="font-medium text-champagne-accent hover:underline">
                List your business
              </Link>{" "}
              to start receiving enquiries from couples.
            </p>
          </div>

          <p className="eyebrow mb-3 text-champagne-accent">Free for couples</p>
          <h1 className="font-display text-4xl font-medium leading-tight sm:text-5xl">
            Your wedding, <span className="italic text-champagne-accent">organised</span>.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-secondary sm:text-base">
            One place to track your countdown, your to-dos and the vendors you&apos;ve fallen in love with.
          </p>

          <ul className="mt-8 divide-y divide-divider">
            {[
              "A countdown to your big day",
              "A checklist that actually fits a modern wedding",
              "Every vendor you've saved, in one place",
            ].map((item) => (
              <li key={item} className="flex items-center gap-3 py-3">
                <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-success text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span className="text-sm text-ink-primary">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="card-elegant space-y-4 p-9">
          <h2 className="font-display text-2xl font-medium">Create your free planner</h2>
          <FieldWrap label="Your name" htmlFor="planner-name">
            <Input id="planner-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Harper & Jules" />
          </FieldWrap>
          <FieldWrap label="Email" htmlFor="planner-email">
            <Input id="planner-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </FieldWrap>
          <FieldWrap label="Wedding date (optional)" htmlFor="planner-date">
            <Input id="planner-date" type="date" value={weddingDate} onChange={(e) => setWeddingDate(e.target.value)} />
          </FieldWrap>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Creating…" : "Create my planner"}
          </Button>
        </form>
      </div>
    </div>
  );
}
