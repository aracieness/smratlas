"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Send, TriangleAlert } from "lucide-react";

const TO = "info@smratlas.com";
/** FormSubmit relays the message to the inbox (the site is static, so it has no mail server of its own). */
const ENDPOINT = `https://formsubmit.co/ajax/${TO}`;
const SUBJECTS = ["General question", "Correction to a record", "New project information", "Partnership", "Press enquiry"];

const field =
  "mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-ring focus:outline-none";

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [mailto, setMailto] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    if (v("_honey")) return; // bot filled the hidden field

    const subject = `[SMR Atlas] ${v("subject")}`;
    const body = [`Name: ${v("name")}`, `Email: ${v("email")}`, ...(v("org") ? [`Organisation: ${v("org")}`] : []), "", v("message")].join("\n");
    setMailto(`mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
    setStatus("sending");

    // The relay can be slow; never leave the visitor waiting longer than this.
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), 25_000);
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        signal: timeout.signal,
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: v("name"),
          email: v("email"),
          organisation: v("org") || "—",
          topic: v("subject"),
          message: v("message"),
          page: window.location.href,
          _subject: subject,
          _replyto: v("email"),
          _template: "table",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: string | boolean };
      if (!res.ok || String(data.success) === "false") throw new Error("send failed");
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    } finally {
      clearTimeout(timer);
    }
  };

  if (status === "sent") {
    return (
      <div className="mt-5 rounded-xl border border-border bg-surface-2 p-6 text-center" role="status">
        <CheckCircle2 className="mx-auto size-10 text-brand-emerald" aria-hidden />
        <p className="mt-3 text-lg font-semibold">Thank you — your message has been sent.</p>
        <p className="mt-1 text-sm text-muted">We usually reply within a few working days.</p>
        <button type="button" onClick={() => setStatus("idle")} className="btn btn-secondary mt-5">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
      {/* Honeypot: hidden from people, bots fill it in. */}
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="text-sm font-medium">
        Name
        <input name="name" required maxLength={120} autoComplete="name" className={field} placeholder="Your name" />
      </label>
      <label className="text-sm font-medium">
        Email
        <input name="email" type="email" required maxLength={254} autoComplete="email" className={field} placeholder="you@example.com" />
      </label>
      <label className="text-sm font-medium">
        Organisation <span className="font-normal text-muted">(optional)</span>
        <input name="org" maxLength={200} autoComplete="organization" className={field} placeholder="Company, university, media…" />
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
        <textarea name="message" required rows={6} maxLength={5000} className={field} placeholder="How can we help?" />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
          {status === "sending" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        {status === "error" ? (
          <p className="flex items-center gap-1.5 text-xs text-foreground" role="alert">
            <TriangleAlert className="size-3.5 text-[var(--stage-inactive)]" aria-hidden />
            The message could not be sent.{" "}
            <a href={mailto} className="link">Send it by email instead</a> or write to {TO}.
          </p>
        ) : (
          <p className="text-xs text-muted">We only use your details to reply. The form is delivered by FormSubmit; see our{" "}<Link href="/privacy" className="link">privacy notice</Link>.</p>
        )}
      </div>
    </form>
  );
}
