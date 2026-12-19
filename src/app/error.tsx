"use client"; // Error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="rounded-full bg-[color-mix(in_srgb,var(--stage-inactive)_14%,transparent)] p-4">
        <TriangleAlert className="size-8 text-[var(--stage-inactive)]" aria-hidden />
      </span>
      <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">Something went wrong</h1>
      <p className="mt-3 text-muted">This section failed to load. Try again, or return to the home page.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => retry()} className="btn btn-primary">
          <RotateCcw className="size-4" aria-hidden /> Try again
        </button>
        <Link href="/" className="btn btn-secondary">Home</Link>
      </div>
    </div>
  );
}
