/** Atom-orbit mark in brand blue / teal / emerald. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="8" fill="var(--brand-blue)" />
      <g fill="none" strokeWidth="1.6">
        <ellipse cx="16" cy="16" rx="11" ry="4.6" stroke="#ffffff" strokeOpacity="0.9" />
        <ellipse cx="16" cy="16" rx="11" ry="4.6" stroke="var(--brand-teal)" transform="rotate(60 16 16)" />
        <ellipse cx="16" cy="16" rx="11" ry="4.6" stroke="#7fd8d8" transform="rotate(-60 16 16)" />
      </g>
      <circle cx="16" cy="16" r="2.6" fill="var(--brand-emerald)" />
    </svg>
  );
}
