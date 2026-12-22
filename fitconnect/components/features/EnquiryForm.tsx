"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { createEnquiry } from "@/lib/storage";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const schema = z.object({
  customerName: z.string().min(2, "Enter your name."),
  customerEmail: z.string().email("Enter a valid email."),
  goal: z.string().optional(),
  message: z.string().min(10, "Tell them a bit about what you're looking for."),
});

type FormValues = z.infer<typeof schema>;

export function EnquiryForm({ profileId, providerName }: { profileId: string; providerName: string }) {
  const [sent, setSent] = useState(false);
  const { show } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    try {
      await createEnquiry({ profileId, ...values });
      setSent(true);
      show(`Session request sent. ${providerName.split(" ")[0]} typically replies within 24h.`);
    } catch {
      show("Couldn't send that — the directory service is having a moment. Try again.", "error");
    }
  }

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[12px] border border-neon-lime/40 bg-bg-surface p-6 text-center"
      >
        <CheckCircle2 className="mx-auto mb-3 h-8 w-8 text-neon-lime" />
        <p className="font-display font-bold">Session request sent.</p>
        <p className="mt-1 text-sm text-text-muted">They&apos;ll be in touch within 24h.</p>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-[12px] border border-border-subtle bg-bg-surface p-5"
    >
      <h3 className="font-display text-lg font-bold">Enquire Now</h3>
      <FieldWrap label="Your name" htmlFor="customerName" error={errors.customerName?.message}>
        <Input id="customerName" {...register("customerName")} error={errors.customerName?.message} />
      </FieldWrap>
      <FieldWrap label="Email" htmlFor="customerEmail" error={errors.customerEmail?.message}>
        <Input id="customerEmail" type="email" {...register("customerEmail")} error={errors.customerEmail?.message} />
      </FieldWrap>
      <FieldWrap label="Goal (optional)" htmlFor="goal">
        <Input id="goal" placeholder="e.g. Break a plateau" {...register("goal")} />
      </FieldWrap>
      <FieldWrap label="Message" htmlFor="message" error={errors.message?.message}>
        <Textarea id="message" placeholder="What are you training for?" {...register("message")} error={errors.message?.message} />
      </FieldWrap>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send Request"}
      </Button>
    </form>
  );
}
