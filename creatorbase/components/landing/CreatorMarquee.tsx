import Image from "next/image";
import Link from "next/link";
import type { Profile } from "@/lib/types";
import { Marquee } from "@/components/magicui/marquee";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatFollowers } from "@/lib/utils";

function MarqueeCreator({ profile: p }: { profile: Profile }) {
  const reach = p.platforms.reduce((sum, s) => sum + s.followers, 0);
  return (
    <Link
      href={`/profile/${p.slug}`}
      tabIndex={-1}
      className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-bg-surface py-2 pr-5 pl-2 transition-colors hover:border-signal-violet"
    >
      <Image src={p.avatarUrl} alt="" width={40} height={40} className="h-10 w-10 rounded-md object-cover" />
      <span>
        <span className="block text-sm font-semibold whitespace-nowrap">{p.name}</span>
        <span className="font-tabular block text-xs whitespace-nowrap text-ink-secondary">
          {formatFollowers(reach)} · {p.niche[0]}
        </span>
      </span>
    </Link>
  );
}

export function CreatorMarquee({ profiles }: { profiles: Profile[] | null }) {
  const half = profiles ? Math.ceil(profiles.length / 2) : 0;
  return (
    <section aria-hidden="true" className="border-y border-border-subtle bg-bg-surface py-6">
      <div className="[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        {profiles ? (
          <>
            <Marquee pauseOnHover repeat={2} className="[--duration:70s]">
              {profiles.slice(0, half).map((p) => (
                <MarqueeCreator key={p.id} profile={p} />
              ))}
            </Marquee>
            <Marquee pauseOnHover reverse repeat={2} className="[--duration:80s]">
              {profiles.slice(half).map((p) => (
                <MarqueeCreator key={p.id} profile={p} />
              ))}
            </Marquee>
          </>
        ) : (
          <div className="space-y-4 p-2">
            <Skeleton className="h-[58px] w-full" />
            <Skeleton className="h-[58px] w-full" />
          </div>
        )}
      </div>
    </section>
  );
}
