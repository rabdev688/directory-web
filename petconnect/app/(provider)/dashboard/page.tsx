"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, MessageCircle, Clock, PawPrint, ExternalLink, Heart, CheckCircle2, ChevronRight } from "lucide-react";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getEnquiriesForProfile, getProfileForUser } from "@/lib/storage";
import type { Enquiry, Profile, User } from "@/lib/types";
import { EnquiryStatusBadge, Pill, StatusBadge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { ListRowSkeleton } from "@/components/ui/Skeleton";
import { InboxEmptyState, ErrorState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { NotificationList } from "@/components/account/NotificationList";
import { AccountSettings } from "@/components/account/AccountSettings";
import { cn, profileCompletion, timeAgo } from "@/lib/utils";

function StatCard({ icon: Icon, label, value, tint }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; tint: string }) {
  return (
    <div className={cn("card-soft p-5", tint)}>
      <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-bg-surface/80">
        <Icon className="h-5 w-5" />
      </span>
      <p className="font-display text-2xl font-semibold">{value}</p>
      <p className="text-sm opacity-80">{label}</p>
    </div>
  );
}

function DashboardContent() {
  const { user: initialUser } = useCurrentUser();
  const [updatedUser, setUpdatedUser] = useState<User | null>(null);
  const user = updatedUser ?? initialUser;
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const load = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    if (!user) return;
    getProfileForUser(user)
      .then(async (p) => {
        setProfile(p);
        setError(false);
        setEnquiries(p ? await getEnquiriesForProfile(p.id) : []);
      })
      .catch(() => setError(true));
  }, [user, reloadKey]);

  const completion = useMemo(() => (profile ? profileCompletion(profile) : 0), [profile]);

  if (!user) return null;

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-14">
        <ErrorState onRetry={load} />
      </div>
    );
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-14">
        <ListRowSkeleton />
        <ListRowSkeleton />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-coral-tint text-coral-ink">
          <PawPrint className="h-7 w-7" />
        </span>
        <h1 className="font-display mb-3 text-2xl font-semibold">Let&apos;s get your practice listed!</h1>
        <p className="mb-6 text-sm text-ink-secondary">Tell pet owners about your practice so they can find you.</p>
        <Link href="/onboarding/1">
          <Button size="lg">Start your profile</Button>
        </Link>
      </div>
    );
  }

  const newCount = enquiries?.filter((e) => e.status === "new").length ?? 0;

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-coral-ink">Provider dashboard</p>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl">Hi, {profile.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={profile.status} />
            <span className="text-xs text-ink-secondary">Updated {timeAgo(profile.updatedAt)}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/onboarding/1">
            <Button variant="secondary" size="sm">
              Edit Profile
            </Button>
          </Link>
          {profile.status === "published" && (
            <Link href={`/profile/${profile.slug}`}>
              <Button size="sm">
                View Profile <ExternalLink className="h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>
      </div>

      {(profile.status === "changes_requested" || profile.status === "rejected" || profile.status === "suspended") && (
        <div className="card-soft mb-8 bg-coral-tint p-5 text-sm">
          <p className="mb-1 font-semibold text-coral-ink">
            {profile.status === "changes_requested"
              ? "A few small changes needed"
              : profile.status === "rejected"
                ? "Profile not approved"
                : "Your profile is paused"}
          </p>
          <p className="text-ink-secondary">
            {profile.reviewerNotes || profile.rejectionReason || "Read the notes above, update your profile and resubmit it for review."}
          </p>
          <Link href="/onboarding/1" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-coral-ink hover:underline">
            Update and resubmit <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      <Tabs
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "enquiries", label: `Enquiries${newCount ? ` (${newCount})` : ""}` },
          { id: "notifications", label: "Notifications" },
          { id: "settings", label: "Settings" },
        ]}
      >
        {(active) => (
          <>
            {active === "overview" && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <StatCard icon={Eye} label="Profile views (30 days)" value={String(148 + profile.reviewCount * 2)} tint="bg-sky-tint text-sky-ink" />
                  <StatCard icon={MessageCircle} label="New enquiries" value={String(newCount)} tint="bg-coral-tint text-coral-ink" />
                  <StatCard icon={Clock} label="Avg. response time" value="6h" tint="bg-sage-tint text-sage-ink" />
                </div>

                <div className="card-soft bg-bg-surface p-6">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="font-display text-xl">Profile completion</h2>
                    <span className="font-display text-2xl font-semibold text-coral-ink">{completion}%</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-sand-surface" role="progressbar" aria-valuenow={completion} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-full rounded-full bg-coral-deep transition-all duration-500" style={{ width: `${completion}%` }} />
                  </div>
                  <ul className="mt-4 grid grid-cols-1 gap-2 text-sm text-ink-secondary sm:grid-cols-2">
                    {[
                      { ok: Boolean(profile.bio.length > 80), label: "A warm, detailed About section" },
                      { ok: profile.licenses.length > 0, label: "At least one credential on file" },
                      { ok: profile.gallery.length > 0, label: "Photos of your practice" },
                      { ok: profile.pricing.packages.length > 0, label: "Service packages with prices" },
                    ].map((item) => (
                      <li key={item.label} className="flex items-center gap-2">
                        <CheckCircle2 className={cn("h-4 w-4 flex-shrink-0", item.ok ? "text-success-ink" : "text-ink-secondary/40")} />
                        {item.label}
                      </li>
                    ))}
                  </ul>
                  <Link href="/onboarding/1" className="mt-4 inline-flex text-sm font-semibold text-coral-ink hover:underline">
                    Keep improving your profile
                  </Link>
                </div>

                <div className="card-soft bg-bg-surface p-6">
                  <h2 className="font-display mb-2 text-xl">How enquiries work</h2>
                  <p className="text-sm text-ink-secondary">
                    Pet owners send their message through PetConnect. Our care team checks the enquiry and shares the
                    customer&apos;s contact details with you when you are ready to reply. Until then, you see a summary
                    here without private contact information.
                  </p>
                </div>
              </div>
            )}

            {active === "enquiries" && (
              <div>
                <h2 className="font-display mb-4 text-xl">Enquiries</h2>
                {enquiries === null && (
                  <div>
                    <ListRowSkeleton />
                    <ListRowSkeleton />
                  </div>
                )}
                {enquiries !== null && enquiries.length === 0 && (
                  <InboxEmptyState
                    title="No messages yet."
                    description="Once your profile is public, pet owners' messages will show up here."
                  />
                )}
                {enquiries !== null &&
                  enquiries.map((e) => (
                    <article key={e.id} className="card-soft mb-4 bg-bg-surface p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-sand-surface">
                            <PawPrint className="h-4 w-4 text-coral-ink" />
                          </span>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-semibold">{e.customerName}</p>
                              {e.petName && <Pill label={`for ${e.petName}`} tone="sky" />}
                            </div>
                            <p className="text-xs text-ink-secondary">
                              {e.serviceRequired} · {timeAgo(e.createdAt)}
                            </p>
                          </div>
                        </div>
                        <EnquiryStatusBadge status={e.status} />
                      </div>

                      <p className="mt-3 text-sm text-ink-secondary">{e.message}</p>

                      <div className="mt-3 grid grid-cols-1 gap-1 text-xs text-ink-secondary sm:grid-cols-2">
                        <p>
                          <span className="font-semibold text-ink-primary">Pet:</span> {e.petSpecies || "—"}, {e.petAge || "—"}
                        </p>
                        <p>
                          <span className="font-semibold text-ink-primary">Area:</span> {e.location}
                        </p>
                      </div>

                      <div className="mt-3 rounded-2xl bg-sand-surface px-4 py-3 text-xs text-ink-secondary">
                        {e.contactShared ? (
                          <>
                            <span className="font-semibold text-ink-primary">Contact details shared by our care team:</span>{" "}
                            {e.customerEmail}
                            {e.customerPhone ? ` · ${e.customerPhone}` : ""}
                          </>
                        ) : (
                          <span className="flex items-center gap-1.5">
                            <Heart className="h-3.5 w-3.5" /> Contact details are held by our care team until you are
                            ready to reply.
                          </span>
                        )}
                      </div>
                    </article>
                  ))}
              </div>
            )}

            {active === "notifications" && <NotificationList audience="provider" userId={user.id} />}

            {active === "settings" && <AccountSettings user={user} onUpdated={setUpdatedUser} />}
          </>
        )}
      </Tabs>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RoleGate allow={["provider"]}>
      <DashboardContent />
    </RoleGate>
  );
}
