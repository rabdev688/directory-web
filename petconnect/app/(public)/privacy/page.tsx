import type { Metadata } from "next";
import { InfoHero, InfoSection } from "@/components/layout/InfoHero";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "How PetConnect collects, uses and protects your information.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <InfoHero
        eyebrow="Privacy"
        title="Your details, handled with care."
        intro="This notice explains what PetConnect collects, why we collect it and the choices you have. Last updated December 2026."
      />

      <div className="space-y-5">
        <InfoSection title="What we collect">
          <ul className="list-disc space-y-1 pl-5">
            <li>Account details: name, email, optional phone number and communication preferences.</li>
            <li>Enquiry details: your pet&apos;s name, species and age, the service you need, preferred date, your area and your message.</li>
            <li>Provider listing details that providers choose to publish.</li>
            <li>Basic activity records when staff review a listing or update an enquiry, so actions can be audited.</li>
          </ul>
        </InfoSection>
        <InfoSection title="How enquiries are shared">
          <p>
            When you send an enquiry, the provider sees the details of your request. Your email address and phone number
            are hidden until our care team shares them with the provider, which happens when the provider is ready to
            reply. We tell you in your account when this happens.
          </p>
        </InfoSection>
        <InfoSection title="What we never do">
          <ul className="list-disc space-y-1 pl-5">
            <li>We do not sell your personal information.</li>
            <li>We do not show your contact details to other pet owners.</li>
            <li>We do not publish provider email addresses or phone numbers publicly.</li>
            <li>We do not use your pet&apos;s information for anything other than helping with your enquiry.</li>
          </ul>
        </InfoSection>
        <InfoSection title="Your choices">
          <p>
            You can update your name, email, phone and communication preferences any time in your account settings. You
            can ask us to close your account or delete your enquiries through the contact page and we will action the
            request within 30 days, unless we must keep a record for legal reasons.
          </p>
        </InfoSection>
        <InfoSection title="How we protect information">
          <p>
            Passwords are stored as salted hashes, never as plain text. Staff actions on listings, enquiries and accounts
            are recorded in an activity log. Access to the staff area is limited to care team accounts.
          </p>
          <p className="rounded-2xl bg-sand-surface p-4 text-xs">
            Note for this demo build: data is stored in your own browser (localStorage) and is not sent to a server. Reset
            it any time by clearing the <code>petconnect:*</code> keys in your browser.
          </p>
        </InfoSection>
        <InfoSection title="Contact">
          <p>
            Questions about privacy? Email hello@petconnect.app or use our contact page and choose &ldquo;Privacy request&rdquo;.
          </p>
        </InfoSection>
      </div>
    </div>
  );
}
