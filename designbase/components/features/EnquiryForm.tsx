"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { createEnquiry } from "@/lib/storage";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const BUDGETS = ["Not sure yet", "Under $10k", "$10k – $25k", "$25k – $50k", "$50k – $100k", "Over $100k"];
const TIMELINES = ["Flexible", "Within 3 months", "Within 6 months", "This year"];

const schema = z.object({
  customerName: z.string().min(2, "Enter your name."),
  customerEmail: z.string().email("Enter a valid email."),
  goal: z.string().optional(),
  budgetRange: z.string().optional(),
  deadline: z.string().optional(),
  location: z.string().optional(),
  message: z.string().min(10, "Tell the studio a little about your project."),
});

type FormValues = z.infer<typeof schema>;

interface EnquiryFormProps {
  profileId: string;
  providerName: string;
  responseTimeHours: number;
}

export function EnquiryForm({ profileId, providerName, responseTimeHours }: EnquiryFormProps) {
  const [sent, setSent] = useState(false);
  const reduce = useReducedMotion();
  const { show } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    try {
      await createEnquiry({
        profileId,
        customerName: values.customerName.trim(),
        customerEmail: values.customerEmail.trim(),
        message: values.message.trim(),
        goal: values.goal?.trim() || undefined,
        budgetRange: values.budgetRange || undefined,
        deadline: values.deadline || undefined,
        location: values.location?.trim() || undefined,
      });
      setSent(true);
      show("Your message has been sent to the studio.");
    } catch {
      show("Couldn't send that just now — please try again.", "error");
    }
  }

  if (sent) {
    return (
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 24 }}
        className="glass-strong rounded-panel p-6 sm:p-10"
      >
        <span
          className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white"
          aria-hidden="true"
        >
          <Check className="h-5 w-5" strokeWidth={2} />
        </span>
        <p className="mt-5 font-display text-[clamp(1.9rem,3vw,2.7rem)] leading-[1]">Sent.</p>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-soft">
          {providerName} usually replies within {responseTimeHours} hours. Your details stay private until they do.
        </p>
        <button
          type="button"
          onClick={() => {
            reset();
            setSent(false);
          }}
          className="glass-chip mt-7 cursor-pointer rounded-full px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-white/70"
        >
          Send another brief
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="glass rounded-panel p-5 sm:p-9" id="enquire-form">
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="meta text-ink">The brief</p>
        <p className="meta">Reply in about {responseTimeHours}h</p>
      </div>

      <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
        <FieldWrap label="Your name" htmlFor="customerName" error={errors.customerName?.message}>
          <Input
            id="customerName"
            autoComplete="name"
            placeholder="First and last name"
            {...register("customerName")}
            error={errors.customerName?.message}
          />
        </FieldWrap>

        <FieldWrap label="Email" htmlFor="customerEmail" error={errors.customerEmail?.message}>
          <Input
            id="customerEmail"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register("customerEmail")}
            error={errors.customerEmail?.message}
          />
        </FieldWrap>

        <FieldWrap label="What are you making" htmlFor="goal" hint="Optional">
          <Input id="goal" placeholder="e.g. A full home renovation" {...register("goal")} />
        </FieldWrap>

        <FieldWrap label="Budget range" htmlFor="budgetRange">
          <Select id="budgetRange" {...register("budgetRange")}>
            <option value="">Prefer not to say</option>
            {BUDGETS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </Select>
        </FieldWrap>

        <FieldWrap label="Where" htmlFor="location" hint="Optional">
          <Input id="location" placeholder="City, region" {...register("location")} />
        </FieldWrap>

        <FieldWrap label="Timeline" htmlFor="deadline">
          <Select id="deadline" {...register("deadline")}>
            <option value="">Flexible</option>
            {TIMELINES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
        </FieldWrap>

        <div className="sm:col-span-2">
          <FieldWrap label="In your own words" htmlFor="message" error={errors.message?.message}>
            <Textarea
              id="message"
              rows={5}
              placeholder="What are you making, and what does done look like?"
              {...register("message")}
              error={errors.message?.message}
            />
          </FieldWrap>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[28ch] text-xs leading-relaxed text-ink-soft">
          No account needed. Your brief goes straight to the studio&apos;s dashboard.
        </p>
        <Button type="submit" variant="accent" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Sending…" : "Send the brief"}
        </Button>
      </div>
    </form>
  );
}
