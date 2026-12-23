import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "What personal data SMR Atlas handles, why, who processes it and how to have it corrected or deleted.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS = [
  {
    title: "What we collect",
    items: [
      "Contact form: your name, email address, optional organisation, subject, message and the page address you sent it from. We use these only to read and answer your message.",
      "Email: anything you send to info@smratlas.com.",
      "Visit statistics: page address, referring site, browser, device type, country and page speed. We see totals only and do not identify or follow individual visitors.",
      "We do not have user accounts or advertising.",
    ],
  },
  {
    title: "Cookies and browser storage",
    items: ["SMR Atlas sets no cookies. Your light or dark theme choice is saved in your own browser and is never sent to us."],
  },
  {
    title: "Services that process data for the site",
    items: [
      "GitHub Pages hosts the site. Like any web host, it receives your IP address and basic request details.",
      "FormSubmit (formsubmit.co) receives contact form messages and forwards them to our inbox.",
      "Cloudflare Web Analytics counts visits without cookies. Cloudflare receives your IP address when the counter loads.",
      "World Nuclear News: news pictures load directly from its website, so it receives your IP address when they are shown.",
      "These services may process data outside your country.",
    ],
  },
  {
    title: "How long we keep messages",
    items: ["We keep messages for as long as needed to answer them and follow up on the subject. You can ask us to delete yours at any time."],
  },
  {
    title: "Your rights",
    items: [
      "You can ask what data we hold about you, and ask us to correct or delete it, or object to its use. This applies under the EU and UK GDPR and under Türkiye's personal data protection law (KVKK, Law No. 6698, Article 11).",
      "You can also complain to your national data protection authority.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageHeader kicker="About" title="Privacy notice" description="What personal data SMR Atlas handles and why. Last changed on 23 December 2026." />
      <div className="space-y-8">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="text-lg font-semibold">{s.title}</h2>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-sm">
              {s.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
        ))}
        <p className="text-sm">
          Privacy questions and requests: <a href="mailto:info@smratlas.com" className="link">info@smratlas.com</a>
        </p>
      </div>
    </div>
  );
}
