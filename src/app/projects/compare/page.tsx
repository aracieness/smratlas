import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { getProjectRows } from "@/lib/rows";
import { CompareView } from "@/components/projects/CompareView";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Compare SMR projects",
  description: "Side-by-side comparison of up to four small modular reactor projects: capacity, design, stage, timeline and developers.",
  alternates: { canonical: "/projects/compare" },
  robots: { index: false, follow: true },
};

export default function ComparePage() {
  const rows = getProjectRows();
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Link href="/projects" className="link mb-4 inline-flex items-center gap-1 text-sm">
        <ArrowLeft className="size-4" aria-hidden /> Back to projects
      </Link>
      <PageHeader kicker="Compare" title="Project comparison" description="Up to four projects side by side. The URL is shareable." />
      <Suspense fallback={<div className="card h-96 animate-pulse" />}>
        <CompareView rows={rows} />
      </Suspense>
    </div>
  );
}
