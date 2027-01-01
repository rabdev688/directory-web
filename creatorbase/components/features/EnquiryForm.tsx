"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { CheckCircle2, Send } from "lucide-react";
import { createEnquiry } from "@/lib/storage";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { formatHours } from "@/lib/utils";

const schema = z.object({
  brandName: z.string().min(2, "Enter your brand or agency name."),
  customerEmail: z.string().email("Enter a valid work email."),
  campaignType: z.string().optional(),
  message: z.string().min(10, "Describe the campaign or partnership."),
});

type FormValues = z.infer<typeof schema>;

export function EnquiryForm({
  profileId,
  creatorName,
  replyHours,
}: {
  profileId: string;
  creatorName: string;
  replyHours?: number;
}) {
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
      show("Partnership request sent.");
    } catch {
      show("We couldn't send that request — please try again.", "error");
    }
  }

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-border-subtle bg-bg-surface p-6 text-center"
      >
        <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-signal-teal-tint">
          <CheckCircle2 className="h-6 w-6 text-[#0b8f80]" />
        </span>
        <p className="font-display text-[15px] font-semibold">Request sent to {creatorName}</p>
        <p className="mt-1.5 text-sm text-ink-secondary">
          They&apos;ll reply to the email on your request{replyHours ? `, usually within ${formatHours(replyHours)}` : ""}.
        </p>
        <button
          onClick={() => setSent(false)}
          className="mt-4 text-xs font-semibold text-signal-violet hover:underline"
        >
          Send another request
        </button>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-2xl border border-border-subtle bg-bg-surface p-5 shadow-[0_24px_50px_-46px_rgba(0,0,0,0.6)]"
    >
      <div className="mb-1">
        <h3 className="font-display text-base font-semibold">Start a collaboration</h3>
        <p className="mt-0.5 text-[13px] leading-snug text-ink-secondary">
          Send {creatorName} your brief — they&apos;ll see it alongside your brand details.
        </p>
      </div>

      <FieldWrap label="Brand / agency name" htmlFor="brandName" error={errors.brandName?.message}>
        <Input id="brandName" {...register("brandName")} error={errors.brandName?.message} placeholder="Fernglow Skincare" />
      </FieldWrap>
      <FieldWrap label="Work email" htmlFor="customerEmail" error={errors.customerEmail?.message}>
        <Input
          id="customerEmail"
          type="email"
          {...register("customerEmail")}
          error={errors.customerEmail?.message}
          placeholder="partnerships@brand.com"
        />
      </FieldWrap>
      <FieldWrap label="Campaign type" htmlFor="campaignType" hint="Optional — helps them route your request.">
        <Input id="campaignType" placeholder="e.g. Sponsored Post" {...register("campaignType")} />
      </FieldWrap>
      <FieldWrap label="Message" htmlFor="message" error={errors.message?.message}>
        <Textarea
          id="message"
          placeholder="Share the product, timeline and what you have in mind…"
          {...register("message")}
          error={errors.message?.message}
        />
      </FieldWrap>

      <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send request"}
        {!isSubmitting && <Send className="h-4 w-4" />}
      </Button>
      <p className="text-center text-[11px] text-ink-tertiary">
        {replyHours ? `Usually replies within ${formatHours(replyHours)} · ` : ""}No fee to browse
      </p>
    </form>
  );
}
