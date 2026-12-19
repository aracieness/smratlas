"use client";

import { Moon, Sun } from "lucide-react";

/**
 * Icons swap purely via CSS (dark: variant), so server and client markup
 * match and there is no hydration flash. The pre-paint script lives in layout.tsx.
 */
export function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="grid size-9 place-items-center rounded-lg border border-border bg-surface text-muted transition-colors hover:border-brand-teal hover:text-foreground"
    >
      <Moon className="size-4 dark:hidden" aria-hidden />
      <Sun className="hidden size-4 dark:block" aria-hidden />
    </button>
  );
}
