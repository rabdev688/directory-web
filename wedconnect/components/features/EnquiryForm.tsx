"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Heart } from "lucide-react";
import { createEnquiry } from "@/lib/storage";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const schema = z.object({
  coupleNames: z.string().min(2, "Please share your names."),
  customerEmail: z.string().email("Enter a valid email."),
  weddingDate: z.string().min(1, "Please share your date."),
  guestCount: z.coerce.number().min(1, "Enter your expected guest count."),
  budgetRange: z.string().min(1, "Please share a budget range."),
  message: z.string().min(10, "Tell them a little about your day."),
});

type FormInput = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

export function EnquiryForm({ profileId, vendorName }: { profileId: string; vendorName: string }) {
  const [sent, setSent] = useState(false);
  const { show } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormOutput>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormOutput) {
    try {
      await createEnquiry({ profileId, ...values });
      setSent(true);
      show(`Your enquiry is on its way to ${vendorName} — most vendors respond within 48 hours.`);
    } catch {
      show("That didn't send — please try again.", "error");
    }
  }

  if (sent) {
    return (
      <div className="card-elegant p-6 text-center">
        <Heart className="mx-auto mb-3 h-6 w-6 fill-champagne-accent text-champagne-accent" />
        <p className="font-display text-xl font-medium">Your enquiry is on its way.</p>
        <p className="mt-2 text-sm text-ink-secondary">Most vendors respond within 48 hours.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card-elegant space-y-4 p-6">
      <h3 className="font-display text-xl font-medium">Check Availability</h3>
      <FieldWrap label="Your names" htmlFor="coupleNames" error={errors.coupleNames?.message}>
        <Input id="coupleNames" placeholder="e.g. Harper & Jules" {...register("coupleNames")} error={errors.coupleNames?.message} />
      </FieldWrap>
      <FieldWrap label="Email" htmlFor="customerEmail" error={errors.customerEmail?.message}>
        <Input id="customerEmail" type="email" {...register("customerEmail")} error={errors.customerEmail?.message} />
      </FieldWrap>
      <FieldWrap label="Wedding date" htmlFor="weddingDate" error={errors.weddingDate?.message}>
        <Input id="weddingDate" type="date" {...register("weddingDate")} error={errors.weddingDate?.message} />
      </FieldWrap>
      <FieldWrap label="Guest count" htmlFor="guestCount" error={errors.guestCount?.message}>
        <Input id="guestCount" type="number" {...register("guestCount")} error={errors.guestCount?.message} />
      </FieldWrap>
      <FieldWrap label="Budget range" htmlFor="budgetRange" error={errors.budgetRange?.message}>
        <Input id="budgetRange" placeholder="e.g. $6,000-$9,000" {...register("budgetRange")} error={errors.budgetRange?.message} />
      </FieldWrap>
      <FieldWrap label="Tell them about your day" htmlFor="message" error={errors.message?.message}>
        <Textarea id="message" placeholder="A little about your vision, your venue, anything that helps" {...register("message")} error={errors.message?.message} />
      </FieldWrap>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send enquiry"}
      </Button>
      <p className="text-center text-xs text-ink-secondary">Free · Goes straight to {vendorName}</p>
    </form>
  );
}
