import type { Metadata } from "next";
import Link from "next/link";
import { HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { InfoHero, InfoSection } from "@/components/layout/InfoHero";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About",
  description: "How PetConnect finds, reviews and lists trusted pet-care providers in your neighbourhood.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <InfoHero
        eyebrow="About PetConnect"
        title="A trusted neighbourhood resource for people who love their pets."
        intro="PetConnect is a reviewed directory of vets, groomers, boarders, trainers, walkers, photographers, rescuers and more. We keep it warm and simple, and we check every listing before it goes live."
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="card-soft bg-coral-tint p-6">
          <HeartHandshake className="mb-3 h-6 w-6 text-coral-ink" />
          <h2 className="font-display text-lg font-semibold">Built for worried owners</h2>
          <p className="mt-1 text-sm text-ink-secondary">Plain language, honest pricing and clear next steps — no jargon, no pressure.</p>
        </div>
        <div className="card-soft bg-sky-tint p-6">
          <ShieldCheck className="mb-3 h-6 w-6 text-sky-ink" />
          <h2 className="font-display text-lg font-semibold">Reviewed, not scraped</h2>
          <p className="mt-1 text-sm text-ink-secondary">Every provider submits their own profile. Our care team checks it before it appears in search.</p>
        </div>
        <div className="card-soft bg-sage-tint p-6">
          <Sparkles className="mb-3 h-6 w-6 text-sage-ink" />
          <h2 className="font-display text-lg font-semibold">Warm by default</h2>
          <p className="mt-1 text-sm text-ink-secondary">From our rounded buttons to our error messages, every detail is meant to calm, not alarm.</p>
        </div>
      </div>

      <div className="mt-8 space-y-5">
        <InfoSection title="What we check">
          <p>
            Our care team reviews the business details, services, species coverage, licences and photos before a profile
            is published. We only show an emergency-care badge when the provider has confirmed it and our team has
            reviewed that claim. Adoption and rescue listings go through an extra safeguarding check.
          </p>
        </InfoSection>
        <InfoSection title="What we don't do">
          <p>
            PetConnect is a directory, not a clinic. We don&apos;t diagnose or treat pets, and we don&apos;t give emergency
            veterinary advice. If your pet needs urgent help, contact your vet or the nearest emergency hospital
            directly.
          </p>
        </InfoSection>
        <InfoSection title="Keep your details safe">
          <p>
            Enquiries travel through our care team first. We share your contact details with a provider only when they
            are ready to reply. Read our <Link href="/privacy" className="font-semibold text-coral-ink hover:underline">privacy notice</Link>{" "}
            for the full picture.
          </p>
        </InfoSection>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-4 rounded-[28px] bg-sand-surface p-7">
        <div className="flex-1">
          <h2 className="font-display text-2xl">Run a pet-care business?</h2>
          <p className="mt-1 text-sm text-ink-secondary">Build a profile in a few short steps and send it to our care team.</p>
        </div>
        <Link href="/register?type=provider">
          <Button>List Your Practice</Button>
        </Link>
      </div>
    </div>
  );
}
