"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";

const TO = "info@smratlas.com";
const SUBJECTS = ["General question", "Correction to a record", "New project information", "Partnership", "Press enquiry"];

const field =
  "mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-ring focus:outline-none";

/**
 * The site is static (no server), so the form composes the message and opens
 * the visitor's email app addressed to info@smratlas.com.
 */
export function ContactForm() {
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const body = [
      `Name: ${v("name")}`,
      `Email: ${v("email")}`,
      ...(v("org") ? [`Organisation: ${v("org")}`] : []),
      "",
      v("message"),
    ]
      .join("\n");
    window.location.href = `mailto:${TO}?subject=${encodeURIComponent(`[SMR Atlas] ${v("subject")}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium">
        Name
        <input name="name" required autoComplete="name" className={field} placeholder="Your name" />
      </label>
      <label className="text-sm font-medium">
        Email
        <input name="email" type="email" required autoComplete="email" className={field} placeholder="you@example.com" />
      </label>
      <label className="text-sm font-medium">
        Organisation <span className="font-normal text-muted">(optional)</span>
        <input name="org" autoComplete="organization" className={field} placeholder="Company, university, media…" />
      </label>
      <label className="text-sm font-medium">
        Subject
        <select name="subject" className={field} defaultValue={SUBJECTS[0]}>
          {SUBJECTS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        Message
        <textarea name="message" required rows={6} className={field} placeholder="How can we help?" />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" className="btn btn-primary">
          <Send className="size-4" aria-hidden /> Send message
        </button>
        <p className="text-xs text-muted" aria-live="polite">
          {sent
            ? `Your email app should open with the message ready to send. If it doesn't, write to ${TO}.`
            : "Opens your email app with the message ready to send."}
        </p>
      </div>
    </form>
  );
}
