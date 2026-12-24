"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MailCheck } from "lucide-react";
import { submitContactMessage } from "@/lib/storage";
import { Button } from "@/components/ui/Button";
import { FieldWrap, Input, Textarea } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";

const TOPICS = ["General question", "Report a listing", "Provider help", "Privacy request", "Something else"];

export function ContactForm() {
  const { show } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Let us know your name.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter a valid email so we can reply.");
    if (message.trim().length < 10) return setError("Tell us a little more so we can help.");
    setBusy(true);
    try {
      await submitContactMessage({ name, email, topic, message });
      setSent(true);
      show("Message sent — our care team will get back to you.");
    } catch {
      setError("That didn't go through — mind trying again?");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="card-soft bg-bg-surface p-8 text-center"
      >
        <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-sage-tint text-sage-ink">
          <MailCheck className="h-6 w-6" />
        </span>
        <p className="font-display text-xl font-semibold">Message received!</p>
        <p className="mt-1 text-sm text-ink-secondary">Our care team usually replies within one working day.</p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card-soft space-y-4 bg-bg-surface p-6 sm:p-7" noValidate>
      <h2 className="font-display text-xl">Send us a message</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FieldWrap label="Your name" htmlFor="contact-name">
          <Input id="contact-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </FieldWrap>
        <FieldWrap label="Email" htmlFor="contact-email">
          <Input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </FieldWrap>
      </div>
      <FieldWrap label="Topic" htmlFor="contact-topic">
        <Select id="contact-topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
      </FieldWrap>
      <FieldWrap label="Message" htmlFor="contact-message">
        <Textarea id="contact-message" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" />
      </FieldWrap>
      {error && (
        <p className="rounded-2xl bg-danger-tint px-4 py-3 text-sm font-semibold text-danger" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={busy}>
        {busy ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
