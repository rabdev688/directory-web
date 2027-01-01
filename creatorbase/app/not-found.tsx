import { Search } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/layout/Logo";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-bg-base px-6 text-center">
      <div
        className="dot-grid-bg absolute inset-0"
        style={{
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 45%, black 30%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 45%, black 30%, transparent 75%)",
        }}
      />
      <div className="mesh-blob -left-20 top-10 h-[300px] w-[300px] bg-signal-lavender opacity-50" />
      <div className="mesh-blob -right-16 bottom-10 h-[280px] w-[280px] bg-signal-pink opacity-40" />

      <div className="relative flex flex-col items-center">
        <Logo />

        <p className="font-display mt-10 text-[clamp(3rem,9vw,5.5rem)] font-semibold leading-none tracking-tight text-ink-primary">
          404
        </p>
        <span className="mt-4 flex h-12 w-12 items-center justify-center rounded-full border border-border-subtle bg-bg-surface shadow-sm">
          <Search className="h-5 w-5 text-ink-secondary" />
        </span>
        <h1 className="font-display mt-6 text-xl font-semibold">We couldn&apos;t find that page</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-secondary">
          The profile may have been unlisted, or the link is out of date. Head back to the directory to keep browsing.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/directory" size="lg">
            Browse creators
          </ButtonLink>
          <ButtonLink href="/" variant="secondary" size="lg">
            Back to home
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
