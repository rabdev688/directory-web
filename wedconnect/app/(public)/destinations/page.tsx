import Link from "next/link";
import Image from "next/image";
import { DESTINATIONS } from "@/lib/destination-data";

export default function DestinationsPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-6 py-12">
      <nav className="mb-4 text-xs text-ink-secondary">
        <Link href="/" className="hover:text-champagne-accent">Home</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-primary">Destination weddings</span>
      </nav>

      <h1 className="font-display text-4xl font-medium text-ink-primary sm:text-5xl">
        Destination weddings
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-secondary">
        A few places couples are choosing for their big day. For help finding planners who can take care of the details, visit the directory&apos;s Planning category.
      </p>

      <div className="mt-12 space-y-16">
        {DESTINATIONS.map((dest, i) => (
          <div
            key={dest.slug}
            id={dest.slug}
            className={`scroll-mt-28 grid grid-cols-1 items-center gap-8 sm:grid-cols-2 sm:gap-12 ${
              i % 2 === 1 ? "sm:[&>*:first-child]:order-2" : ""
            }`}
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-[24px]">
              <Image
                src={dest.imageId}
                alt={`${dest.name} — destination wedding inspiration`}
                fill
                sizes="(min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div>
              <h2 className="font-display text-3xl font-medium text-ink-primary">{dest.name}</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{dest.description}</p>
              <Link
                href="/directory?category=Planning"
                className="mt-5 inline-block rounded-full bg-champagne-accent px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-champagne-accent-hover"
              >
                Find a planner
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
