"use client";

import { useState } from "react";
import { Check, Copy, Quote, Share2 } from "lucide-react";

/**
 * "Cite" + "Share" for any record. Citation follows a neutral APA-like style
 * with retrieval date (computed in the browser at click time).
 */
export function CiteShare({ title, path, updated }: { title: string; path: string; updated: string }) {
  const [copied, setCopied] = useState<"cite" | "link" | null>(null);
  const url = `https://smratlas.com${path}`;
  const year = updated.slice(0, 4);

  const citation = () => {
    const today = new Date().toISOString().slice(0, 10);
    return `SMR Atlas. (${year}). ${title} [Data set]. Retrieved ${today}, from ${url}. Licensed under CC BY 4.0.`;
  };

  const copy = async (kind: "cite" | "link", text: string) => {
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
        <Quote className="size-4 text-brand-teal" aria-hidden /> Cite this record
      </h2>
      <p className="mt-3 rounded-lg bg-surface-2 p-3 font-mono text-[11px] leading-relaxed text-muted">
        SMR Atlas. ({year}). {title} [Data set]. Retrieved &lt;date&gt;, from {url}. CC BY 4.0.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => copy("cite", citation())} className="btn btn-primary py-2 text-xs">
          {copied === "cite" ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          {copied === "cite" ? "Copied" : "Copy citation"}
        </button>
        <button type="button" onClick={share} className="btn btn-secondary py-2 text-xs">
          {copied === "link" ? <Check className="size-3.5" aria-hidden /> : <Share2 className="size-3.5" aria-hidden />}
          {copied === "link" ? "Link copied" : "Share"}
        </button>
      </div>
    </div>
  );
}
