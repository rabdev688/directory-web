"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { createEnquiry } from "@/lib/storage";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const schema = z.object({
  customerName: z.string().min(2, "Let us know your name."),
  customerEmail: z.string().email("Enter a valid email."),
  petName: z.string().optional(),
  message: z.string().min(10, "Tell them a bit about what you need."),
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
      show(`Your message is on its way to ${providerName}!`);
    } catch {
      show("That didn't go through — mind trying again?", "error");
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
        <Heart className="mx-auto mb-2 h-6 w-6 fill-coral-primary text-coral-primary" />
        <p className="font-display font-semibold">Your message is on its way!</p>
        <p className="mt-1 text-sm text-ink-secondary">Most providers reply within a day.</p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card-soft space-y-4 bg-bg-surface p-6">
      <h3 className="font-display font-semibold">Send a Message</h3>
      <FieldWrap label="Your name" htmlFor="customerName" error={errors.customerName?.message}>
        <Input id="customerName" {...register("customerName")} error={errors.customerName?.message} />
      </FieldWrap>
      <FieldWrap label="Email" htmlFor="customerEmail" error={errors.customerEmail?.message}>
        <Input id="customerEmail" type="email" {...register("customerEmail")} error={errors.customerEmail?.message} />
      </FieldWrap>
      <FieldWrap label="Your pet's name (optional)" htmlFor="petName">
        <Input id="petName" placeholder="e.g. Luna" {...register("petName")} />
      </FieldWrap>
      <FieldWrap label="Message" htmlFor="message" error={errors.message?.message}>
        <Textarea id="message" placeholder="What does your pet need?" {...register("message")} error={errors.message?.message} />
      </FieldWrap>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Book a Visit"}
      </Button>
    </form>
  );
}
