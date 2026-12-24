"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { createEnquiry } from "@/lib/storage";
import { SPECIES_OPTIONS } from "@/lib/types";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const schema = z.object({
  customerName: z.string().trim().min(2, "Let us know your name."),
  customerEmail: z.string().trim().email("Enter a valid email."),
  customerPhone: z.string().trim().max(30).optional(),
  petName: z.string().trim().max(60).optional(),
  petSpecies: z.string().min(1, "Pick your pet's species."),
  petAge: z.string().trim().min(1, "Tell them roughly how old your pet is."),
  serviceRequired: z.string().trim().min(2, "Pick or type the service you need."),
  preferredDate: z.string().optional(),
  location: z.string().trim().min(2, "Where are you based?"),
  message: z.string().trim().min(10, "Tell them a bit about what you need."),
  // Honeypot field — real users never fill this in.
  company: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface EnquiryFormProps {
  profileId: string;
  providerName: string;
  providerCity: string;
  providerRegion: string;
  servicesOffered: string[];
}

export function EnquiryForm({
  profileId,
  providerName,
  providerCity,
  providerRegion,
  servicesOffered,
}: EnquiryFormProps) {
  const [sent, setSent] = useState(false);
  const { show } = useToast();
  const { user } = useCurrentUser();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      petSpecies: "",
      serviceRequired: servicesOffered[0] ?? "",
      location: `${providerCity}, ${providerRegion}`,
    },
  });

  useEffect(() => {
    if (user?.role === "customer") {
      reset((values) => ({
        ...values,
        customerName: user.name,
        customerEmail: user.email,
        customerPhone: user.phone ?? "",
      }));
    }
  }, [user, reset]);

  async function onSubmit(values: FormValues) {
    // Honeypot: pretend success, store nothing.
    if (values.company) {
      setSent(true);
      return;
    }
    try {
      await createEnquiry({
        profileId,
        customerId: user?.role === "customer" ? user.id : undefined,
        customerName: values.customerName,
        customerEmail: values.customerEmail,
        customerPhone: values.customerPhone || undefined,
        petName: values.petName || undefined,
        petSpecies: values.petSpecies,
        petAge: values.petAge,
        serviceRequired: values.serviceRequired,
        preferredDate: values.preferredDate || undefined,
        location: values.location,
        message: values.message,
      });
      setSent(true);
      show(`Your message is on its way to ${providerName}!`);
    } catch (err) {
      const code = err instanceof Error ? err.message : "unknown";
      if (code === "duplicate") {
        show("Looks like you already sent this exact message — give them a little time to reply.", "error");
      } else if (code === "rate_limit") {
        show("That's a lot of messages in one hour. Please wait a bit before sending another.", "error");
      } else {
        show("That didn't go through — mind trying again?", "error");
      }
    }
  }

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="card-soft bg-bg-surface p-6 text-center"
      >
        <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-coral-tint">
          <Heart className="h-6 w-6 fill-coral-deep text-coral-deep" />
        </span>
        <p className="font-display text-lg font-semibold">Your message is on its way!</p>
        <p className="mt-1 text-sm text-ink-secondary">
          Most providers reply within a day. Our care team shares your contact details with {providerName} when they are
          ready to reply.
        </p>
        <Button variant="ghost" size="sm" className="mt-4" onClick={() => setSent(false)}>
          Send another message
        </Button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card-soft space-y-4 bg-bg-surface p-6" noValidate>
      <div>
        <h3 className="font-display text-lg font-semibold">Send a Message</h3>
        <p className="mt-0.5 text-xs text-ink-secondary">No account needed. We only share your details once the provider is ready to reply.</p>
      </div>

      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" {...register("company")} />

      <FieldWrap label="Your name" htmlFor="customerName" error={errors.customerName?.message}>
        <Input id="customerName" autoComplete="name" {...register("customerName")} error={errors.customerName?.message} />
      </FieldWrap>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FieldWrap label="Email" htmlFor="customerEmail" error={errors.customerEmail?.message}>
          <Input id="customerEmail" type="email" autoComplete="email" {...register("customerEmail")} error={errors.customerEmail?.message} />
        </FieldWrap>
        <FieldWrap label="Phone (optional)" htmlFor="customerPhone" error={errors.customerPhone?.message}>
          <Input id="customerPhone" type="tel" autoComplete="tel" {...register("customerPhone")} error={errors.customerPhone?.message} />
        </FieldWrap>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FieldWrap label="Your pet's name (optional)" htmlFor="petName">
          <Input id="petName" placeholder="e.g. Luna" {...register("petName")} />
        </FieldWrap>
        <FieldWrap label="Species" htmlFor="petSpecies" error={errors.petSpecies?.message}>
          <Select id="petSpecies" {...register("petSpecies")} error={errors.petSpecies?.message}>
            <option value="">Pick a species</option>
            {SPECIES_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </FieldWrap>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FieldWrap label="Pet's age" htmlFor="petAge" error={errors.petAge?.message}>
          <Input id="petAge" placeholder="e.g. 4 years, senior" {...register("petAge")} error={errors.petAge?.message} />
        </FieldWrap>
        <FieldWrap label="Preferred date (optional)" htmlFor="preferredDate">
          <Input id="preferredDate" type="date" {...register("preferredDate")} />
        </FieldWrap>
      </div>
      <FieldWrap label="Service needed" htmlFor="serviceRequired" error={errors.serviceRequired?.message}>
        <Select id="serviceRequired" {...register("serviceRequired")} error={errors.serviceRequired?.message}>
          {servicesOffered.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
          <option value="Something else">Something else</option>
        </Select>
      </FieldWrap>
      <FieldWrap label="Your location" htmlFor="location" error={errors.location?.message}>
        <Input id="location" {...register("location")} error={errors.location?.message} />
      </FieldWrap>
      <FieldWrap label="Message" htmlFor="message" error={errors.message?.message}>
        <Textarea id="message" placeholder="What does your pet need?" {...register("message")} error={errors.message?.message} />
      </FieldWrap>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Book a Visit"}
      </Button>
      <p className="text-center text-xs text-ink-secondary">
        For medical emergencies, call your vet or the nearest emergency hospital directly.
      </p>
    </form>
  );
}
