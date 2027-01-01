"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, MoreHorizontal, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { RoleGate } from "@/components/RoleGate";
import { getEnquiries, getPendingProfiles, getProfiles, setProfileStatus } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { PlatformBadge, StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { ListRowSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { formatFollowers, timeAgo } from "@/lib/utils";

type SortKey = "newest" | "followers" | "name";
type PanelMode = "review" | "reject" | "changes" | null;

const SORT_LABELS: Record<SortKey, string> = {
  newest: "Newest",
  followers: "Followers",
  name: "Name",
};

function AdminContent() {
  const [pending, setPending] = useState<Profile[] | null>(null);
  const [error, setError] = useState(false);
  const [stats, setStats] = useState({ totalProfiles: 0, publishedProfiles: 0, totalEnquiries: 0 });
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [panel, setPanel] = useState<{ profile: Profile; mode: PanelMode } | null>(null);
  const [notes, setNotes] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const { show } = useToast();
  const menuRef = useRef<HTMLTableCellElement>(null);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    Promise.all([getPendingProfiles(), getProfiles(), getEnquiries()])
      .then(([p, all, enquiries]) => {
        setPending(p);
        setError(false);
        setStats({
          totalProfiles: all.length,
          publishedProfiles: all.filter((x) => x.status === "published").length,
          totalEnquiries: enquiries.length,
        });
      })
      .catch(() => setError(true));
  }, [reloadKey]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpenMenuId(null);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const sorted = pending
    ? [...pending].sort((a, b) => {
        if (sortKey === "name") return a.name.localeCompare(b.name);
        if (sortKey === "followers") {
          const af = Math.max(...a.platforms.map((p) => p.followers), 0);
          const bf = Math.max(...b.platforms.map((p) => p.followers), 0);
          return bf - af;
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      })
    : [];

  async function handleApprove(p: Profile) {
    await setProfileStatus(p.id, "published");
    show(`${p.name} is now live in the directory.`);
    setPanel(null);
    setOpenMenuId(null);
    load();
  }

  async function handleConfirmPanel() {
    if (!panel) return;
    if (panel.mode === "reject") {
      await setProfileStatus(panel.profile.id, "rejected", { rejectionReason: notes });
      show(`${panel.profile.name}'s profile was rejected.`);
    } else if (panel.mode === "changes") {
      await setProfileStatus(panel.profile.id, "changes_requested", { reviewerNotes: notes });
      show(`Change request sent to ${panel.profile.name}.`);
    }
    setPanel(null);
    setNotes("");
    load();
  }

  return (
    <div className="mx-auto max-w-5xl px-6 pb-24 pt-12">
      <Reveal className="mb-9">
        <p className="eyebrow mb-2.5 flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5" /> Trust &amp; Safety
        </p>
        <h1 className="font-display text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold leading-tight">Review queue</h1>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-secondary">
          Creator profiles waiting for approval. Approved profiles go live in the public directory with their audience
          data and rate cards.
        </p>
      </Reveal>

      <RevealGroup className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-3" stagger={0.08}>
        {[
          { label: "Total creators", value: stats.totalProfiles },
          { label: "Published", value: stats.publishedProfiles },
          { label: "Requests received", value: stats.totalEnquiries },
        ].map((s) => (
          <RevealItem key={s.label}>
            <div className="metric-card-hover rounded-2xl border border-border-subtle bg-bg-surface p-5">
              <p className="eyebrow mb-2">{s.label}</p>
              <p className="font-tabular font-display text-3xl font-semibold leading-none">{s.value}</p>
            </div>
          </RevealItem>
        ))}
      </RevealGroup>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display flex items-center gap-2 text-lg font-semibold">
          Pending review
          <span className="font-tabular rounded-full bg-ink-primary px-2.5 py-0.5 text-xs font-semibold text-white">
            {pending?.length ?? 0}
          </span>
        </h2>
        <div className="flex items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-surface p-1">
          <span className="px-2 text-xs font-medium text-ink-secondary">Sort</span>
          {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
            <button
              key={k}
              onClick={() => setSortKey(k)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                sortKey === k ? "bg-ink-primary text-white" : "text-ink-secondary hover:text-ink-primary"
              }`}
            >
              {SORT_LABELS[k]}
            </button>
          ))}
        </div>
      </div>

      {error && <ErrorState onRetry={load} />}
      {!error && pending === null && (
        <div className="rounded-2xl border border-border-subtle bg-bg-surface px-6">
          <ListRowSkeleton />
          <ListRowSkeleton />
          <ListRowSkeleton />
        </div>
      )}
      {!error && pending !== null && pending.length === 0 && (
        <InboxEmptyState
          title="The queue is clear."
          description="No creator profiles are waiting on review right now — new submissions land here instantly."
        />
      )}

      {!error && sorted.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-border-subtle bg-bg-surface">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-ink-secondary">
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider">Creator</th>
                <th className="hidden px-4 py-3.5 text-xs font-semibold uppercase tracking-wider md:table-cell">
                  Platform
                </th>
                <th className="hidden px-4 py-3.5 text-xs font-semibold uppercase tracking-wider sm:table-cell">
                  Followers
                </th>
                <th className="hidden px-4 py-3.5 text-xs font-semibold uppercase tracking-wider lg:table-cell">
                  Submitted
                </th>
                <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-border-subtle transition-colors last:border-b-0 hover:bg-bg-base"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar src={p.avatarUrl} name={p.name} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{p.name}</p>
                        <p className="truncate text-xs text-ink-secondary">{p.niche.join(" · ")}</p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-4 py-4 md:table-cell">
                    <div className="flex gap-1.5">
                      {p.platforms.map((pl) => (
                        <PlatformBadge key={pl.platform} platform={pl.platform} />
                      ))}
                    </div>
                  </td>
                  <td className="font-tabular hidden px-4 py-4 sm:table-cell">
                    {formatFollowers(Math.max(...p.platforms.map((pl) => pl.followers), 0))}
                  </td>
                  <td className="font-tabular hidden px-4 py-4 text-xs text-ink-secondary lg:table-cell">
                    {timeAgo(p.updatedAt)}
                  </td>
                  <td className="relative px-6 py-4 text-right" ref={openMenuId === p.id ? menuRef : undefined}>
                    <button
                      onClick={() => setOpenMenuId(openMenuId === p.id ? null : p.id)}
                      aria-label={`Actions for ${p.name}`}
                      className="rounded-lg border border-border-subtle p-2 transition-all hover:border-ink-primary/25 hover:bg-bg-surface"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                    <AnimatePresence>
                      {openMenuId === p.id && (
                        <motion.div
                          initial={{ opacity: 0, y: 6, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4, scale: 0.97 }}
                          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute right-6 top-full z-20 mt-1.5 w-52 rounded-xl border border-border-subtle bg-bg-surface p-1.5 text-left shadow-[0_24px_50px_-30px_rgba(0,0,0,0.5)]"
                        >
                          <button
                            onClick={() => {
                              setPanel({ profile: p, mode: "review" });
                              setOpenMenuId(null);
                            }}
                            className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-bg-base"
                          >
                            Review profile
                          </button>
                          <button
                            onClick={() => handleApprove(p)}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#0b8f80] transition-colors hover:bg-signal-teal-tint"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve &amp; publish
                          </button>
                          <button
                            onClick={() => {
                              setPanel({ profile: p, mode: "changes" });
                              setOpenMenuId(null);
                            }}
                            className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-signal-violet transition-colors hover:bg-signal-violet-tint"
                          >
                            Request changes
                          </button>
                          <div className="my-1 border-t border-border-subtle" />
                          <button
                            onClick={() => {
                              setPanel({ profile: p, mode: "reject" });
                              setOpenMenuId(null);
                            }}
                            className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-danger transition-colors hover:bg-[#fde8e8]"
                          >
                            Reject
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={!!panel}
        onClose={() => {
          setPanel(null);
          setNotes("");
        }}
        title={panel?.profile.name ?? ""}
        description={panel?.mode === "review" ? "Media kit review" : undefined}
      >
        {panel?.mode === "review" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {panel.profile.platforms.map((pl) => (
                <PlatformBadge key={pl.platform} platform={pl.platform} />
              ))}
              <StatusBadge status={panel.profile.status} />
            </div>
            <div className="rounded-xl border border-border-subtle bg-bg-base p-4">
              <p className="eyebrow mb-2 text-[10px]">Bio</p>
              <p className="text-sm leading-relaxed text-ink-secondary">{panel.profile.bio}</p>
            </div>
            <div>
              <p className="eyebrow mb-2 text-[10px]">Rate card</p>
              {panel.profile.rateCard.map((r) => (
                <div key={r.type} className="flex justify-between border-b border-border-subtle py-2 text-sm last:border-b-0">
                  <span className="text-ink-secondary">{r.type}</span>
                  <span className="font-tabular font-semibold">{r.priceRange}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button onClick={() => handleApprove(panel.profile)}>
                <Check className="h-4 w-4" /> Approve
              </Button>
              <Button variant="secondary" onClick={() => setPanel({ profile: panel.profile, mode: "changes" })}>
                Request changes
              </Button>
              <Button variant="danger" onClick={() => setPanel({ profile: panel.profile, mode: "reject" })}>
                Reject
              </Button>
            </div>
          </div>
        )}

        {(panel?.mode === "reject" || panel?.mode === "changes") && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-border-subtle bg-bg-base p-3.5">
              <Avatar src={panel.profile.avatarUrl} name={panel.profile.name} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{panel.profile.name}</p>
                <p className="truncate text-xs text-ink-secondary">{panel.profile.tagline}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {panel.mode === "reject"
                ? `Explain why ${panel.profile.name}'s profile isn't a fit for the directory. The creator sees this message.`
                : `Tell ${panel.profile.name} what to update before the profile can be published. The creator sees this message.`}
            </p>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                panel.mode === "reject"
                  ? "e.g. Audience data couldn't be verified from the connected accounts…"
                  : "e.g. Please add audience demographics for each connected platform…"
              }
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setPanel({ profile: panel.profile, mode: "review" })}>
                Back
              </Button>
              <Button
                variant={panel.mode === "reject" ? "danger" : "primary"}
                onClick={handleConfirmPanel}
                disabled={!notes.trim()}
              >
                {panel.mode === "reject" ? "Reject profile" : "Send request"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Reveal className="mt-8 flex items-start gap-3 rounded-2xl border border-border-subtle bg-bg-surface p-5 text-sm text-ink-secondary">
        <ArrowUpRight className="mt-0.5 h-4 w-4 flex-shrink-0 text-ink-tertiary" />
        <p>
          Approved profiles appear in the public directory immediately. Requested changes are emailed to the creator with
          your notes attached.
        </p>
      </Reveal>
    </div>
  );
}

export default function AdminPage() {
  return (
    <RoleGate allow={["admin"]}>
      <AdminContent />
    </RoleGate>
  );
}
