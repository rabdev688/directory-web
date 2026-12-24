import { PawDivider } from "@/components/ui/Illustration";

export function InfoHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <div className="mb-10">
      <p className="text-sm font-semibold text-coral-ink">{eyebrow}</p>
      <h1 className="font-display mt-2 text-4xl leading-tight sm:text-5xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-secondary">{intro}</p>
      <PawDivider className="mt-8 justify-start" />
    </div>
  );
}

export function InfoSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card-soft bg-bg-surface p-6 sm:p-7">
      <h2 className="font-display mb-2 text-xl">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-ink-secondary">{children}</div>
    </section>
  );
}
