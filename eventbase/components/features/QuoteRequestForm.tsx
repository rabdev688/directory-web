"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { createEnquiry } from "@/lib/storage";
import { enquiryFormSchema, type EnquiryFormInput, type EnquiryFormOutput } from "@/lib/schemas";
import { BUDGET_RANGES, OCCASION_OPTIONS } from "@/lib/types";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { formatDay } from "@/lib/utils";

interface QuoteRequestFormProps {
  profileId: string;
  supplierName: string;
  responseTime: string;
}

export function QuoteRequestForm({ profileId, supplierName, responseTime }: QuoteRequestFormProps) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [submitError, setSubmitError] = useState(false);
  const [receipt, setReceipt] = useState<EnquiryFormOutput | null>(null);
  const { show } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EnquiryFormInput, unknown, EnquiryFormOutput>({
    resolver: zodResolver(enquiryFormSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      eventDate: "",
      occasion: "",
      budgetRange: "",
      requirements: "",
    },
  });

  async function onSubmit(values: EnquiryFormOutput) {
    setStatus("sending");
    setSubmitError(false);
    try {
      await createEnquiry({ profileId, ...values });
      setReceipt(values);
      setStatus("sent");
      show("Quote request sent.");
    } catch {
      // Keep the entered values so the planner can retry without retyping.
      setStatus("idle");
      setSubmitError(true);
      show("That didn't go through — your details are still here.", "error");
    }
  }

  if (status === "sent" && receipt) {
    return (
      <div id="request-quote" className="panel scroll-mt-28 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-signal text-signal-ink">
            <CheckCircle2 className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
          </span>
          <span className="inline-flex h-7 items-center rounded-full border border-ink/12 px-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-mute">
            Request sent
          </span>
        </div>
        <p className="eyebrow mt-6">Brief delivered</p>
        <h3 className="mt-2 font-display text-[clamp(1.9rem,2.4vw,2.2rem)] leading-[0.98] tracking-[-0.035em] text-ink">
          Quote request sent.
        </h3>
        <p className="mt-2.5 text-[13px] text-ink-dim">Here is what happens next.</p>
        <ol className="mt-5 space-y-4 border-t border-ink/10 pt-5 text-[13px] leading-relaxed text-ink-dim">
          <li className="flex gap-3">
            <span className="tabular mt-0.5 shrink-0 font-mono text-[10px] font-semibold text-signal-deep">01</span>
            <span>
              {supplierName} receives your brief and replies to{" "}
              <span className="font-medium text-ink">{receipt.customerEmail}</span> {responseTime.toLowerCase()}.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="tabular mt-0.5 shrink-0 font-mono text-[10px] font-semibold text-signal-deep">02</span>
            <span>
              They confirm availability for {formatDay(receipt.eventDate)} and prepare a quote for {receipt.headcount}{" "}
              guests against your {receipt.budgetRange} budget.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="tabular mt-0.5 shrink-0 font-mono text-[10px] font-semibold text-signal-deep">03</span>
            <span>If anything changes, reply to their email with the new details — your brief stays attached.</span>
          </li>
        </ol>
        <button
          type="button"
          className="pill-outline mt-6 h-11 w-full cursor-pointer text-[13px] font-medium"
          onClick={() => {
            reset();
            setReceipt(null);
            setSubmitError(false);
            setStatus("idle");
          }}
        >
          <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          Send another request
        </button>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const sending = status === "sending";

  return (
    <form
      id="request-quote"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="panel scroll-mt-28 space-y-4 p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Request a quote</p>
          <h3 className="mt-2 font-display text-[clamp(1.8rem,2.3vw,2.15rem)] leading-[0.98] tracking-[-0.035em] text-ink">
            Send a structured brief.
          </h3>
        </div>
        <span className="mt-1 inline-flex h-7 shrink-0 items-center rounded-full border border-ink/12 px-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-mute">
          No fee
        </span>
      </div>
      <p className="text-[12.5px] leading-relaxed text-ink-dim">
        Goes directly to {supplierName}. Expected reply: {responseTime.toLowerCase()}.
      </p>
      <div className="h-px bg-ink/10" aria-hidden="true" />

      <FieldWrap label="Your name" htmlFor="customerName" error={errors.customerName?.message}>
        <Input id="customerName" autoComplete="name" {...register("customerName")} error={errors.customerName?.message} />
      </FieldWrap>
      <FieldWrap label="Work email" htmlFor="customerEmail" error={errors.customerEmail?.message}>
        <Input
          id="customerEmail"
          type="email"
          autoComplete="email"
          {...register("customerEmail")}
          error={errors.customerEmail?.message}
        />
      </FieldWrap>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FieldWrap label="Event date" htmlFor="eventDate" error={errors.eventDate?.message}>
          <Input
            id="eventDate"
            type="date"
            min={today}
            {...register("eventDate")}
            error={errors.eventDate?.message}
          />
        </FieldWrap>
        <FieldWrap label="Headcount" htmlFor="headcount" error={errors.headcount?.message}>
          <Input
            id="headcount"
            type="number"
            min={1}
            inputMode="numeric"
            placeholder="e.g. 250"
            {...register("headcount")}
            error={errors.headcount?.message}
          />
        </FieldWrap>
      </div>
      <FieldWrap label="Occasion" htmlFor="occasion" hint="Optional — helps the supplier read the brief.">
        <Select id="occasion" {...register("occasion")}>
          <option value="">Select an occasion</option>
          {OCCASION_OPTIONS.map((o) => (
            <option key={o.label} value={o.label}>
              {o.label}
            </option>
          ))}
        </Select>
      </FieldWrap>
      <FieldWrap label="Budget range" htmlFor="budgetRange" error={errors.budgetRange?.message}>
        <Select id="budgetRange" {...register("budgetRange")} aria-invalid={!!errors.budgetRange}>
          <option value="">Choose a range</option>
          {BUDGET_RANGES.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </Select>
      </FieldWrap>
      <FieldWrap label="Requirements" htmlFor="requirements" error={errors.requirements?.message}>
        <Textarea
          id="requirements"
          rows={4}
          placeholder="Venue, run of show, equipment, dietary requirements…"
          {...register("requirements")}
          error={errors.requirements?.message}
        />
      </FieldWrap>

      {submitError && (
        <p
          role="alert"
          className="rounded-[14px] border border-danger/30 bg-danger/[0.06] px-3.5 py-3 text-xs font-medium leading-relaxed text-danger-deep"
        >
          Your request wasn&apos;t sent. Nothing you typed was lost — press the button below to try again.
        </p>
      )}

      <button
        type="submit"
        disabled={sending}
        className="pill-primary h-11 w-full cursor-pointer text-[13px] font-semibold disabled:pointer-events-none disabled:opacity-45"
      >
        {sending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
            Sending request…
          </>
        ) : (
          <>
            {submitError ? "Try again" : "Send quote request"}
            <ArrowRight className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
          </>
        )}
      </button>
      <p className="text-center font-mono text-[9.5px] uppercase leading-relaxed tracking-[0.1em] text-ink-mute">
        No payment or commitment. Details shared only with this supplier.
      </p>
    </form>
  );
}
