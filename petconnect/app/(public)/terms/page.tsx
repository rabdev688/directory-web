import type { Metadata } from "next";
import { InfoHero, InfoSection } from "@/components/layout/InfoHero";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The rules for using PetConnect as a pet owner or a pet-care provider.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <InfoHero
        eyebrow="Terms of use"
        title="Simple, fair rules for everyone."
        intro="By using PetConnect you agree to these terms. They keep the directory useful and safe for pet owners and providers alike. Last updated December 2026."
      />

      <div className="space-y-5">
        <InfoSection title="What PetConnect is">
          <p>
            PetConnect is a directory that helps pet owners find pet-care providers. We review listings before they are
            published, but we do not provide the services ourselves and we do not supervise providers. The agreement
            for any service is between you and the provider.
          </p>
        </InfoSection>
        <InfoSection title="No medical advice or emergency service">
          <p>
            PetConnect does not diagnose, treat or give veterinary advice, and we do not operate an emergency line.
            Emergency availability badges appear only when a provider confirmed their availability and our care team
            reviewed it. For urgent health concerns, contact a veterinary professional directly.
          </p>
        </InfoSection>
        <InfoSection title="For pet owners">
          <ul className="list-disc space-y-1 pl-5">
            <li>Give accurate details about your pet and what you need, so providers can help safely.</li>
            <li>Do not send abusive, misleading or spam enquiries. We may limit or block repeat senders.</li>
            <li>Check a provider&apos;s credentials, insurance and prices before you book.</li>
            <li>Keep your account password private.</li>
          </ul>
        </InfoSection>
        <InfoSection title="For providers">
          <ul className="list-disc space-y-1 pl-5">
            <li>Only claim services, capacities or credentials that you can support if asked.</li>
            <li>Only declare emergency availability if you can genuinely provide it.</li>
            <li>Keep your listing accurate and tell us about changes to licences or service areas.</li>
            <li>Use customer contact details only to respond to the enquiry you received.</li>
            <li>We may request changes, reject, suspend or remove a listing that breaks these terms or misleads pet owners.</li>
          </ul>
        </InfoSection>
        <InfoSection title="Reviews and content">
          <p>
            Ratings shown on profiles come from owner feedback collected outside this release. We may remove content that
            is abusive, misleading or unrelated to pet care.
          </p>
        </InfoSection>
        <InfoSection title="Changes and contact">
          <p>
            We may update these terms from time to time and will change the date above. Questions? Use the contact page
            or email hello@petconnect.app.
          </p>
        </InfoSection>
      </div>
    </div>
  );
}
