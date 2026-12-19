"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

/** "Share" for any record: native share sheet, or copies the link. */
export function CiteShare({ title, path, updated }: { title: string; path: string; updated: string }) {
  const [copied, setCopied] = useState<"link" | null>(null);
  const url = `https://smratlas.com${path}`;

  const copy = async (kind: "link", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      window.prompt("Copy:", text);
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${title} · SMR Atlas`, url });
        return;
      } catch {
        /* user cancelled → fall through to copy */
      }
    }
    copy("link", url);
  };

  return (
    <div className="card p-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <Share2 className="size-4 text-brand-teal" aria-hidden /> Share this page
      </h2>
      <p className="mt-2 text-xs text-muted">Last reviewed {updated}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => copy("link", url)} className="btn btn-primary py-2 text-xs">
          {copied === "link" ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          {copied === "link" ? "Link copied" : "Copy link"}
        </button>
        <button type="button" onClick={share} className="btn btn-secondary py-2 text-xs">
          <Share2 className="size-3.5" aria-hidden /> Share
        </button>
      </div>
    </div>
  );
}
