"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2 } from "lucide-react";
import { createEnquiry } from "@/lib/storage";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const schema = z.object({
  customerName: z.string().min(2, "Required."),
  customerEmail: z.string().email("Enter a valid email."),
  eventDate: z.string().min(1, "Required."),
  headcount: z.coerce.number().min(1, "Enter an expected headcount."),
  budgetRange: z.string().min(1, "Required."),
  requirements: z.string().min(10, "Describe your requirements."),
});

type FormInput = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

export function QuoteRequestForm({ profileId }: { profileId: string }) {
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
      show("Quote request sent.");
    } catch {
      show("That didn't go through — please try again.", "error");
    }
  }

  if (sent) {
    return (
      <div className="rounded-[6px] border border-border-default bg-bg-surface p-5 text-center">
        <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-success" />
        <p className="text-sm font-semibold">Quote request sent.</p>
        <p className="mt-1 text-xs text-ink-secondary">Suppliers typically respond within 2 business days.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 rounded-[6px] border border-border-default bg-bg-surface p-5">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-secondary">Request a Quote</h3>
      <FieldWrap label="Your name" htmlFor="customerName" error={errors.customerName?.message}>
        <Input id="customerName" {...register("customerName")} error={errors.customerName?.message} />
      </FieldWrap>
      <FieldWrap label="Email" htmlFor="customerEmail" error={errors.customerEmail?.message}>
        <Input id="customerEmail" type="email" {...register("customerEmail")} error={errors.customerEmail?.message} />
      </FieldWrap>
      <FieldWrap label="Event date" htmlFor="eventDate" error={errors.eventDate?.message}>
        <Input id="eventDate" type="date" {...register("eventDate")} error={errors.eventDate?.message} />
      </FieldWrap>
      <FieldWrap label="Expected headcount" htmlFor="headcount" error={errors.headcount?.message}>
        <Input id="headcount" type="number" {...register("headcount")} error={errors.headcount?.message} />
      </FieldWrap>
      <FieldWrap label="Budget range" htmlFor="budgetRange" error={errors.budgetRange?.message}>
        <Input id="budgetRange" placeholder="e.g. $10,000-$20,000" {...register("budgetRange")} error={errors.budgetRange?.message} />
      </FieldWrap>
      <FieldWrap label="Requirements" htmlFor="requirements" error={errors.requirements?.message}>
        <Textarea id="requirements" placeholder="Describe your event and specific requirements" {...register("requirements")} error={errors.requirements?.message} />
      </FieldWrap>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Request a Quote"}
      </Button>
    </form>
  );
}
