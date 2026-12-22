"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { createEnquiry } from "@/lib/storage";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const schema = z.object({
  customerName: z.string().min(2, "Enter your name."),
  customerEmail: z.string().email("Enter a valid email."),
  goal: z.string().optional(),
  message: z.string().min(10, "Tell the studio a little about your project."),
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
      show("Your message has been sent to the studio.");
    } catch {
      show("Couldn't send that just now — please try again.", "error");
    }
  }

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-t border-line-hairline pt-8 text-center">
        <Check className="mx-auto mb-3 h-5 w-5 text-accent-clay" strokeWidth={1.25} />
        <p className="font-display text-lg">Your message is on its way.</p>
        <p className="mt-1 text-sm text-ink-secondary">{providerName} typically replies within 48 hours.</p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 border-t border-line-hairline pt-8" id="enquire">
      <h3 className="font-display text-xl">Enquire</h3>
      <FieldWrap label="Your name" htmlFor="customerName" error={errors.customerName?.message}>
        <Input id="customerName" {...register("customerName")} error={errors.customerName?.message} />
      </FieldWrap>
      <FieldWrap label="Email" htmlFor="customerEmail" error={errors.customerEmail?.message}>
        <Input id="customerEmail" type="email" {...register("customerEmail")} error={errors.customerEmail?.message} />
      </FieldWrap>
      <FieldWrap label="Project type (optional)" htmlFor="goal">
        <Input id="goal" placeholder="e.g. Full home renovation" {...register("goal")} />
      </FieldWrap>
      <FieldWrap label="Message" htmlFor="message" error={errors.message?.message}>
        <Textarea id="message" placeholder="Tell them about your project." {...register("message")} error={errors.message?.message} />
      </FieldWrap>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send Message"}
      </Button>
    </form>
  );
}
