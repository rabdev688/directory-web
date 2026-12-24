import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin } from "lucide-react";
import { InfoHero } from "@/components/layout/InfoHero";
import { ContactForm } from "@/components/features/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the PetConnect care team about listings, enquiries or your account.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-14">
      <InfoHero
        eyebrow="Contact"
        title="We're here to help."
        intro="Questions about a listing, an enquiry or your account? Send the care team a note and we'll reply within one working day."
      />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-4">
          <div className="card-soft bg-sand-surface p-6">
            <p className="flex items-center gap-2 font-semibold">
              <Mail className="h-4 w-4 text-coral-ink" /> Email
            </p>
            <p className="mt-1 text-sm text-ink-secondary">hello@petconnect.app</p>
            <p className="mt-3 flex items-center gap-2 font-semibold">
              <Clock className="h-4 w-4 text-coral-ink" /> Care team hours
            </p>
            <p className="mt-1 text-sm text-ink-secondary">Monday to Friday, 9am–6pm. Reviews usually take under two working days.</p>
            <p className="mt-3 flex items-center gap-2 font-semibold">
              <MapPin className="h-4 w-4 text-coral-ink" /> Based in
            </p>
            <p className="mt-1 text-sm text-ink-secondary">Asheville, NC — supporting pet owners and providers across the country.</p>
          </div>
          <div className="card-soft bg-sky-tint p-6 text-sm text-sky-ink">
            <p className="font-semibold">Looking for quick answers?</p>
            <p className="mt-1">
              Visit the <Link href="/faq" className="font-semibold underline">pet owner FAQ</Link> for questions about enquiries, favourites and account safety.
            </p>
          </div>
          <div className="card-soft bg-danger-tint p-6 text-sm text-danger">
            <p className="font-semibold">This isn&apos;t an emergency line.</p>
            <p className="mt-1">If your pet is unwell or hurt, call your vet or the nearest emergency animal hospital now.</p>
          </div>
        </div>

        <ContactForm />
      </div>
    </div>
  );
}
