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
  brandName: z.string().min(2, "Enter your brand or agency name."),
  customerEmail: z.string().email("Enter a valid work email."),
  campaignType: z.string().optional(),
  message: z.string().min(10, "Describe the campaign or partnership."),
});

type FormValues = z.infer<typeof schema>;

export function EnquiryForm({ profileId, creatorName }: { profileId: string; creatorName: string }) {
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
      show("Media kit request sent. Average response time: 18h.");
    } catch {
      show("Couldn't send that request — try again.", "error");
    }
  }

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-[10px] border border-border-subtle bg-bg-surface p-5 text-center">
        <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-signal-teal" />
        <p className="font-display font-semibold">Request sent to {creatorName}.</p>
        <p className="mt-1 text-sm text-ink-secondary">Average response time: 18h.</p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-[10px] border border-border-subtle bg-bg-surface p-5">
      <h3 className="font-display mb-1 font-semibold">Request Media Kit</h3>
      <FieldWrap label="Brand / agency name" htmlFor="brandName" error={errors.brandName?.message}>
        <Input id="brandName" {...register("brandName")} error={errors.brandName?.message} />
      </FieldWrap>
      <FieldWrap label="Work email" htmlFor="customerEmail" error={errors.customerEmail?.message}>
        <Input id="customerEmail" type="email" {...register("customerEmail")} error={errors.customerEmail?.message} />
      </FieldWrap>
      <FieldWrap label="Campaign type (optional)" htmlFor="campaignType">
        <Input id="campaignType" placeholder="e.g. Sponsored Post" {...register("campaignType")} />
      </FieldWrap>
      <FieldWrap label="Message" htmlFor="message" error={errors.message?.message}>
        <Textarea id="message" placeholder="Tell them about the campaign." {...register("message")} error={errors.message?.message} />
      </FieldWrap>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Start Collaboration"}
      </Button>
    </form>
  );
}
