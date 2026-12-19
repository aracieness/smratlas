import type { Metadata } from "next";
import { Clock, Mail, MessageSquareText } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact SMR Atlas",
  description: "Get in touch with SMR Atlas: corrections, new project information, partnerships and press enquiries.",
  alternates: { canonical: "/contact" },
};

const TOPICS = [
  { title: "Corrections", text: "Spotted an outdated stage, date or capacity? Tell us the record and, if you can, a source." },
  { title: "New information", text: "Announcements, licensing steps or agreements we have not covered yet." },
  { title: "Partnerships & press", text: "Collaboration, media and research enquiries." },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageHeader kicker="Contact" title="Get in touch" description="Questions, corrections or new information about a project? Send us a message and we will get back to you." />
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="form-h" className="card p-6">
          <h2 id="form-h" className="flex items-center gap-2 text-lg font-semibold">
            <MessageSquareText className="size-5 text-brand-teal" aria-hidden /> Send a message
          </h2>
          <ContactForm />
        </section>
        <aside className="space-y-4">
          <div className="card p-6">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Mail className="size-4 text-brand-teal" aria-hidden /> Email
            </h2>
            <a href="mailto:info@smratlas.com" className="link mt-2 inline-block text-lg font-medium">info@smratlas.com</a>
            <p className="mt-3 flex items-center gap-2 text-xs text-muted">
              <Clock className="size-3.5" aria-hidden /> We usually reply within a few working days.
            </p>
          </div>
          <div className="card p-6">
            <h2 className="text-sm font-semibold">What you can write to us about</h2>
            <ul className="mt-3 space-y-3 text-sm">
              {TOPICS.map((t) => (
                <li key={t.title}>
                  <p className="font-medium">{t.title}</p>
                  <p className="text-muted">{t.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
