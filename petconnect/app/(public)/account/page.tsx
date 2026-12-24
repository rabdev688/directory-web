"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, MessageCircle, Inbox, CalendarHeart, ArrowRight } from "lucide-react";
import { RoleGate } from "@/components/RoleGate";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { getEnquiriesForCustomer, getFavouriteIds, getProfiles, toggleFavourite } from "@/lib/storage";
import type { Enquiry, Profile, User } from "@/lib/types";
import { EnquiryStatusBadge, Pill } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { ListRowSkeleton } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/EmptyState";
import { NotificationList } from "@/components/account/NotificationList";
import { AccountSettings } from "@/components/account/AccountSettings";
import { useToast } from "@/components/ui/Toast";
import { timeAgo } from "@/lib/utils";

function AccountContent() {
  const { user: initialUser } = useCurrentUser();
  const router = useRouter();
  const { show } = useToast();
  const [updatedUser, setUpdatedUser] = useState<User | null>(null);
  const user = updatedUser ?? initialUser;
  const [profiles, setProfiles] = useState<Profile[] | null>(null);
  const [favourites, setFavourites] = useState<string[] | null>(null);
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user) return;
    Promise.all([getProfiles(), getFavouriteIds(user.id), getEnquiriesForCustomer(user.id, user.email)])
      .then(([p, f, e]) => {
        setProfiles(p);
        setFavourites(f);
        setEnquiries(e);
        setError(false);
      })
      .catch(() => setError(true));
  }, [user, reloadKey]);

  const published = useMemo(() => (profiles ?? []).filter((p) => p.status === "published"), [profiles]);
  const profileNames = useMemo(() => {
    const map = new Map<string, string>();
    (profiles ?? []).forEach((p) => map.set(p.id, p.name));
    return map;
  }, [profiles]);
  const saved = useMemo(() => published.filter((p) => favourites?.includes(p.id)), [published, favourites]);

  if (!user) return null;

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-14">
        <ErrorState onRetry={() => setReloadKey((k) => k + 1)} />
      </div>
    );
  }

  const loading = profiles === null || favourites === null || enquiries === null;
  const openEnquiries = enquiries?.filter((e) => !["closed", "spam"].includes(e.status)).length ?? 0;

  async function removeFavourite(profileId: string, name: string) {
    await toggleFavourite(user!.id, profileId).catch(() => undefined);
    setFavourites((prev) => (prev ? prev.filter((id) => id !== profileId) : prev));
    show(`${name} removed from favourites.`);
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <p className="text-sm font-semibold text-coral-ink">Pet owner account</p>
      <h1 className="font-display mt-1 text-3xl sm:text-4xl">Hi, {user.name.split(" ")[0]}</h1>
      <p className="mt-2 text-sm text-ink-secondary">Your saved providers, enquiry history and account settings.</p>

      <div className="mt-8">
        <Tabs
          tabs={[
            { id: "overview", label: "Overview" },
            { id: "favourites", label: `Favourites${saved.length ? ` (${saved.length})` : ""}` },
            { id: "enquiries", label: `Enquiries${enquiries?.length ? ` (${enquiries.length})` : ""}` },
            { id: "notifications", label: "Notifications" },
            { id: "settings", label: "Settings" },
          ]}
        >
          {(active) => (
            <>
              {active === "overview" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <div className="card-soft bg-coral-tint p-5 text-coral-ink">
                      <Heart className="mb-2 h-5 w-5" />
                      <p className="font-display text-2xl font-semibold">{saved.length}</p>
                      <p className="text-sm opacity-80">Saved providers</p>
                    </div>
                    <div className="card-soft bg-sky-tint p-5 text-sky-ink">
                      <MessageCircle className="mb-2 h-5 w-5" />
                      <p className="font-display text-2xl font-semibold">{enquiries?.length ?? 0}</p>
                      <p className="text-sm opacity-80">Enquiries sent</p>
                    </div>
                    <div className="card-soft bg-sage-tint p-5 text-sage-ink">
                      <Inbox className="mb-2 h-5 w-5" />
                      <p className="font-display text-2xl font-semibold">{openEnquiries}</p>
                      <p className="text-sm opacity-80">Open enquiries</p>
                    </div>
                  </div>

                  <div className="card-soft bg-bg-surface p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="font-display text-xl">Latest enquiries</h2>
                      <Link href="/directory" className="inline-flex items-center gap-1 text-sm font-semibold text-coral-ink hover:underline">
                        Find more care <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                    {loading && <ListRowSkeleton />}
                    {!loading && enquiries && enquiries.length === 0 && (
                      <p className="text-sm text-ink-secondary">You haven&apos;t sent any enquiries yet.</p>
                    )}
                    <ul className="space-y-3">
                      {enquiries?.slice(0, 3).map((e) => (
                        <li key={e.id} className="flex items-start justify-between gap-3 rounded-2xl bg-bg-base p-4">
                          <div>
                            <p className="text-sm font-semibold">{profileNames.get(e.profileId) ?? "Provider"}</p>
                            <p className="text-xs text-ink-secondary">
                              {e.serviceRequired} · {timeAgo(e.createdAt)}
                            </p>
                          </div>
                          <EnquiryStatusBadge status={e.status} />
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="card-soft bg-sand-surface p-6 text-sm text-ink-secondary">
                    <p className="font-semibold text-ink-primary">How your details are shared</p>
                    <p className="mt-1">
                      When you send an enquiry, our care team checks it first. We share your name, email and phone with
                      the provider only when they are ready to reply. You can update your details under Settings.
                    </p>
                  </div>
                </div>
              )}

              {active === "favourites" && (
                <div>
                  <h2 className="font-display mb-4 text-xl">Saved providers</h2>
                  {loading && (
                    <div>
                      <ListRowSkeleton />
                      <ListRowSkeleton />
                    </div>
                  )}
                  {!loading && saved.length === 0 && (
                    <EmptyState
                      title="No favourites saved yet."
                      description="Tap the heart on any provider to keep them here for later."
                      actionLabel="Browse the directory"
                      onAction={() => router.push("/directory")}
                    />
                  )}
                  {!loading && saved.length > 0 && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {saved.map((p) => (
                        <article key={p.id} className="card-soft overflow-hidden bg-bg-surface">
                          <Link href={`/profile/${p.slug}`} className="block">
                            <div className="relative h-36 w-full">
                              <Image src={p.heroImageUrl} alt={p.name} fill sizes="(min-width: 640px) 45vw, 100vw" className="object-cover" />
                            </div>
                          </Link>
                          <div className="p-4">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-display font-semibold">{p.name}</p>
                                <p className="text-xs text-ink-secondary">
                                  {p.location.city}, {p.location.region}
                                </p>
                              </div>
                              <button
                                onClick={() => removeFavourite(p.id, p.name)}
                                aria-label={`Remove ${p.name} from favourites`}
                                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-coral-tint text-coral-ink transition-transform hover:scale-110"
                              >
                                <Heart className="h-4 w-4 fill-current" />
                              </button>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {p.serviceTypes.slice(0, 2).map((s) => (
                                <Pill key={s} label={s} tone="coral" />
                              ))}
                            </div>
                            <Link href={`/profile/${p.slug}`} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-coral-ink hover:underline">
                              View profile <ArrowRight className="h-4 w-4" />
                            </Link>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {active === "enquiries" && (
                <div>
                  <h2 className="font-display mb-4 text-xl">Your enquiries</h2>
                  {loading && (
                    <div>
                      <ListRowSkeleton />
                      <ListRowSkeleton />
                    </div>
                  )}
                  {!loading && enquiries && enquiries.length === 0 && (
                    <EmptyState
                      title="No enquiries yet."
                      description="When you message a provider, you can follow its status here."
                      actionLabel="Find a provider"
                      onAction={() => router.push("/directory")}
                    />
                  )}
                  <div className="space-y-4">
                    {enquiries?.map((e) => (
                      <article key={e.id} className="card-soft bg-bg-surface p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-display font-semibold">{profileNames.get(e.profileId) ?? "Provider"}</p>
                              {e.petName && <Pill label={`for ${e.petName}`} tone="sky" />}
                            </div>
                            <p className="mt-0.5 text-xs text-ink-secondary">
                              {e.serviceRequired} · sent {timeAgo(e.createdAt)}
                            </p>
                          </div>
                          <EnquiryStatusBadge status={e.status} />
                        </div>
                        <p className="mt-3 text-sm text-ink-secondary">{e.message}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
                          {e.preferredDate && (
                            <span className="inline-flex items-center gap-1">
                              <CalendarHeart className="h-3.5 w-3.5" /> Preferred date: {e.preferredDate}
                            </span>
                          )}
                          <span>{e.contactShared ? "Provider has your contact details" : "Contact details held by our care team"}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {active === "notifications" && <NotificationList audience="customer" userId={user.id} />}
              {active === "settings" && <AccountSettings user={user} onUpdated={setUpdatedUser} />}
            </>
          )}
        </Tabs>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <RoleGate allow={["customer"]}>
      <AccountContent />
    </RoleGate>
  );
}
