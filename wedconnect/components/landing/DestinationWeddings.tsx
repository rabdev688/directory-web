import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { DESTINATIONS } from "@/lib/destination-data";

export function DestinationWeddings() {
  return (
    <section className="px-6 py-16 sm:py-20">
      <div className="mx-auto max-w-[1400px]">
        <h2 className="font-display text-4xl font-medium leading-tight text-ink-primary sm:text-[2.75rem]">
          Plan your destination wedding
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary">
          Dreaming of saying &quot;I do&quot; somewhere further afield? Get inspired by these destinations.
        </p>

        <div className="mt-10 flex gap-6 overflow-x-auto pb-2 [scrollbar-width:none] [-ms-overflow-style:none] sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-6 [&::-webkit-scrollbar]:hidden">
          {DESTINATIONS.map((dest) => (
            <Link
              key={dest.slug}
              href={`/destinations#${dest.slug}`}
              className="group w-[193px] shrink-0 sm:w-auto"
            >
              <div className="relative aspect-[193/246] overflow-hidden rounded-2xl">
                <Image
                  src={dest.imageId}
                  alt={`${dest.name} — destination wedding inspiration`}
                  fill
                  sizes="(min-width: 1024px) 193px, (min-width: 640px) 30vw, 45vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                />
              </div>
              <p className="mt-3 text-center text-sm font-medium text-ink-primary">{dest.name}</p>
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 rounded-full border border-border-input bg-bg-surface px-5 py-2.5 text-sm text-ink-primary transition-colors hover:border-champagne-accent hover:text-champagne-accent"
          >
            Discover all destinations
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
