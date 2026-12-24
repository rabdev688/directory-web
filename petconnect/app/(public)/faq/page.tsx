import type { Metadata } from "next";
import Link from "next/link";
import { InfoHero } from "@/components/layout/InfoHero";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Pet owner FAQ",
  description: "Answers to common questions about using PetConnect to find pet care, send enquiries and manage your account.",
};

const FAQS = [
  {
    q: "Is every provider on PetConnect checked?",
    a: "Yes. Providers write their own listing and our care team reviews it before it goes live. Only approved profiles appear in the directory and search results. Credentials are shown on profiles when the provider has submitted them and we have checked them.",
  },
  {
    q: "How do enquiries work?",
    a: "Open a provider's profile, tell us about your pet and send the form. Our care team checks the enquiry, then shares your contact details with the provider when they are ready to reply. Most providers reply within a day.",
  },
  {
    q: "Do I need an account to send an enquiry?",
    a: "No. Anyone can send an enquiry. Pet owner accounts are free and let you save favourite providers, track your enquiry history and update your details. You can register in under a minute.",
  },
  {
    q: "Why can't I see a provider's email or phone number straight away?",
    a: "To protect both sides from spam. Direct contact details are shared by our care team once an enquiry is ready to move forward. If a provider chooses to list a website, that link appears on their profile.",
  },
  {
    q: "Does PetConnect give veterinary advice or emergency help?",
    a: "No. PetConnect is a directory. We don't diagnose or treat pets and we don't run an emergency line. For urgent medical help, contact a vet or emergency animal hospital directly. We show an emergency-care badge only when a provider confirmed their availability and our team reviewed it.",
  },
  {
    q: "How do favourites work?",
    a: "Sign in as a pet owner and tap the heart on any profile or folder card. Saved providers appear in your account under Favourites. Tap the heart again to remove them.",
  },
  {
    q: "What does 'Credentials on file' mean?",
    a: "It means the provider has submitted at least one qualification, licence or certification and our care team has reviewed it. You can see the full list, including the issuer and year, on their profile.",
  },
  {
    q: "I run a pet-care business. How do I get listed?",
    a: "Create a provider account, complete the seven-step profile builder and submit it for review. Our care team approves the listing, asks for changes with a clear note, or explains why it isn't a fit. You can track everything from your provider dashboard.",
  },
  {
    q: "How do you handle adoption and rescue listings?",
    a: "Rescue organisations go through an extra safeguarding check before publishing, and their profiles carry a 'Safeguarding reviewed' chip. Adoption fees and processes are set by the rescue, not by PetConnect.",
  },
  {
    q: "How do I report a listing or a problem?",
    a: "Use our contact page and choose 'Report a listing'. Include the provider name and what happened. Our care team reviews every report and can pause a listing while we check.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <InfoHero
        eyebrow="Pet owner FAQ"
        title="Questions, answered warmly."
        intro="Everything you need to know about finding care, sending enquiries and keeping your details safe."
      />

      <div className="space-y-3">
        {FAQS.map((item) => (
          <details key={item.q} className="group card-soft bg-bg-surface p-5 open:bg-coral-tint/30">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold marker:content-none">
              {item.q}
              <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-sand-surface text-coral-ink transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{item.a}</p>
          </details>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[28px] bg-sage-tint p-7">
        <div>
          <h2 className="font-display text-xl">Still need a hand?</h2>
          <p className="mt-1 text-sm text-ink-secondary">Our care team is happy to help.</p>
        </div>
        <Link href="/contact">
          <Button>Contact us</Button>
        </Link>
      </div>
    </div>
  );
}
