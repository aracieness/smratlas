import type { Metadata } from "next";
import { Suspense } from "react";
import { Rss } from "lucide-react";
import { DATASET_LAST_UPDATED } from "@/data";
import { getFeedItems } from "@/lib/feed";
import { PageHeader } from "@/components/ui/PageHeader";
import { UpdatesTimeline, UpdatesTimelineStatic } from "@/components/updates/UpdatesTimeline";

export const metadata: Metadata = {
  title: "SMR Updates — Licensing, Construction, Policy, Agreements",
  description:
    "Dated, sourced updates on small modular reactor projects worldwide: regulatory decisions, construction milestones, policy, financing and cancellations.",
  alternates: { canonical: "/updates", types: { "application/rss+xml": "/rss.xml" } },
};

export default function UpdatesPage() {
  const items = getFeedItems();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <PageHeader
        kicker="Updates"
        title="Updates"
        description={`${items.length} dated developments, licensing steps, policy actions and agreements — each linked to its source. For daily press coverage see News.`}
        updated={DATASET_LAST_UPDATED}
        actions={
          <a href="/rss.xml" className="btn btn-secondary">
            <Rss className="size-4 text-brand-amber" aria-hidden /> RSS feed
          </a>
        }
      />
      <Suspense fallback={<UpdatesTimelineStatic items={items} />}>
        <UpdatesTimeline items={items} />
      </Suspense>
    </div>
  );
}
