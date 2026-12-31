"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { ArrowRight, BadgeCheck, Check, ShieldCheck } from "lucide-react";
import { getProfileBySlug, getPublishedProfiles } from "@/lib/storage";
import type { Profile } from "@/lib/types";
import { SectionPanel } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProfileHero } from "@/components/profile/ProfileHero";
import { ProjectAlbums } from "@/components/profile/ProjectAlbums";
import { Reviews } from "@/components/profile/Reviews";
import { QuoteRequestForm } from "@/components/features/QuoteRequestForm";
import { SupplierCard } from "@/components/directory/SupplierCard";
import { formatMonth, formatQuoteBasis, quoteContext } from "@/lib/utils";

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="border-t border-ink/10 pt-3.5">
      <dt className="font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-ink-mute">{label}</dt>
      <dd className="mt-1.5 font-display text-[1.55rem] leading-tight tracking-[-0.02em] text-ink">{value}</dd>
      {note && <p className="mt-1 text-xs leading-snug text-ink-dim">{note}</p>}
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="px-2.5 pt-24 sm:px-4 sm:pt-28">
        <div className="grid overflow-hidden rounded-[28px] border border-line/70 bg-surface lg:grid-cols-[1.04fr_0.96fr] lg:rounded-[34px]">
          <div className="hero-panel flex min-h-[420px] flex-col justify-center p-6 sm:p-10 lg:min-h-[560px] lg:p-12">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-6 h-16 w-2/3 max-w-lg rounded-[14px]" />
            <Skeleton className="mt-4 h-5 w-96 max-w-full" />
            <Skeleton className="mt-8 h-11 w-44" />
          </div>
          <Skeleton className="min-h-[320px] rounded-none sm:min-h-[420px] lg:min-h-[560px]" />
        </div>
      </div>
      <div className="wrap grid gap-8 pb-20 pt-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Skeleton className="h-48 w-full rounded-panel" />
          <Skeleton className="h-64 w-full rounded-panel" />
          <Skeleton className="h-52 w-full rounded-panel" />
        </div>
        <Skeleton className="h-[520px] w-full rounded-panel" />
      </div>
    </div>
  );
}

export default function ProfileDetailPage() {
  const params = useParams<{ slug: string }>();
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [related, setRelated] = useState<Profile[]>([]);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    Promise.all([getProfileBySlug(params.slug), getPublishedProfiles()])
      .then(([p, all]) => {
        setProfile(p);
        setRelated(
          p
            ? all
                .filter((x) => x.id !== p.id && x.category === p.category)
                .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
                .slice(0, 3)
            : []
        );
      })
      .catch(() => setError(true));
  }, [params.slug, reloadKey]);

  if (error) {
    return (
      <div className="wrap pb-24 pt-36">
        <ErrorState
          onRetry={() => {
            setProfile(undefined);
            setError(false);
            setReloadKey((k) => k + 1);
          }}
        />
      </div>
    );
  }

  if (profile === undefined) return <ProfileSkeleton />;

  if (profile === null || profile.status !== "published") {
    notFound();
  }

  const p = profile;
  const verification = p.verification;

  return (
    <>
      <ProfileHero profile={p} />

      <div className="wrap grid gap-8 pb-10 pt-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
        <div className="min-w-0 space-y-6">
          <SectionPanel index="01" title="Capability summary">
            <p className="text-[15px] leading-relaxed text-ink">{p.capabilitySummary}</p>
            <p className="mt-4 text-sm leading-relaxed text-ink-dim">{p.bio}</p>
            {p.highlights.length > 0 && (
              <ul className="mt-6 grid gap-2.5 border-t border-ink/10 pt-5 sm:grid-cols-3">
                {p.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-[13px] leading-snug text-ink-dim">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bronze" strokeWidth={2} aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>
            )}
          </SectionPanel>

          <SectionPanel index="02" title="Equipment inventory">
            {p.equipmentInventory.length === 0 ? (
              <p className="text-sm text-ink-dim">No equipment inventory listed.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[420px] text-sm">
                  <thead>
                    <tr className="text-left font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute">
                      <th className="w-1/2 pb-3 font-medium">Item</th>
                      <th className="w-24 pb-3 pr-6 text-right font-medium">Quantity</th>
                      <th className="pb-3 font-medium">Spec notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.equipmentInventory.map((item, i) => (
                      <tr key={`${item.item}-${i}`} className="border-t border-ink/10">
                        <td className="py-3 pr-4 text-ink">{item.item}</td>
                        <td className="tabular py-3 pr-6 text-right font-medium text-ink-dim">
                          {item.quantity.toLocaleString("en-US")}
                        </td>
                        <td className="py-3 text-ink-dim">{item.specNotes ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionPanel>

          <SectionPanel index="03" title="Crew, capacity & quote basis">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3">
              <Stat label="Crew size" value={`${p.crewSize} people`} note="Standard booking" />
              <Stat
                label="Capacity"
                value={p.capacity ? `${p.capacity.min}–${p.capacity.max}` : "Not capacity-bound"}
                note={p.capacity ? "Guests per event" : "Scales with brief"}
              />
              <Stat label="Quote basis" value={formatQuoteBasis(p.quoteBasis)} note={quoteContext(p)} />
              <Stat label="Response time" value={p.responseTime} note="Typical reply to a brief" />
              <Stat label="Region" value={p.region} note="Primary service area" />
              <Stat
                label="Occasions"
                value={p.occasions.length > 0 ? p.occasions[0] : "—"}
                note={
                  p.occasions.length > 1
                    ? `Also ${p.occasions.slice(1).join(", ").toLowerCase()}`
                    : "Specialist"
                }
              />
            </dl>
          </SectionPanel>

          <SectionPanel
            index="04"
            title="Past events & case studies"
            action={<span className="text-xs text-ink-mute">Open an album to view the gallery</span>}
          >
            <ProjectAlbums events={p.pastEvents} />
          </SectionPanel>

          <Reviews profile={p} />
        </div>

        <aside className="min-w-0 space-y-5 lg:sticky lg:top-24 lg:h-fit">
          <QuoteRequestForm profileId={p.id} supplierName={p.name} responseTime={p.responseTime} />

          <div className="panel p-5 sm:p-6">
            <p className="eyebrow">Verification</p>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5 text-ink-dim">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-bronze" strokeWidth={1.75} aria-hidden="true" />
                {p.verified ? "Reviewed and approved by EventBase" : "Listing review in progress"}
              </li>
              {verification && (
                <>
                  <li className="flex items-start gap-2.5 text-ink-dim">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-bronze" strokeWidth={1.75} aria-hidden="true" />
                    {verification.insuranceOnFile ? "Certificate of insurance on file" : "Insurance not on file"}
                  </li>
                  <li className="flex items-start gap-2.5 text-ink-dim">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-bronze" strokeWidth={2} aria-hidden="true" />
                    {verification.licensingVerified ? "Licensing and registration verified" : "Licensing not verified"}
                  </li>
                </>
              )}
            </ul>
            {verification && (
              <p className="mt-4 border-t border-ink/10 pt-4 text-xs leading-relaxed text-ink-mute">
                Documents checked: {verification.documentsChecked}. Last reviewed {formatMonth(p.updatedAt)}.
              </p>
            )}
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="wrap pb-8 pt-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t border-ink/12 pt-10">
            <div>
              <p className="eyebrow">More in {p.category}</p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,3vw,2.5rem)] leading-[0.96] tracking-[-0.035em] text-ink">
                Compare nearby options.
              </h2>
            </div>
            <Link
              href={`/directory?category=${encodeURIComponent(p.category)}`}
              className="group inline-flex items-center gap-2 text-[13px] font-medium text-ink transition-colors hover:text-signal-deep"
            >
              <span className="link-underline">All {p.category} suppliers</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                strokeWidth={1.7}
                aria-hidden="true"
              />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <SupplierCard key={r.id} profile={r} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
