import type { ReactorFamily } from "@/types/smr";

/** Brand color per reactor family — reused by charts and design pages. */
export const FAMILY_COLOR: Record<ReactorFamily, string> = {
  iPWR: "#1598C5",
  PWR: "#0067A5",
  BWR: "#2586C5",
  HTGR: "#F0A52B",
  SFR: "#E66B45",
  LFR: "#7167C8",
  MSR: "#C06BCB",
  FHR: "#00A6A6",
  GFR: "#8B75C9",
  HPR: "#35B86B",
  Other: "#7A8B99",
};

type Core = "rods" | "pebbles" | "pool" | "salt" | "pipes";
const CORE: Record<ReactorFamily, Core> = {
  iPWR: "rods",
  PWR: "rods",
  BWR: "rods",
  HTGR: "pebbles",
  FHR: "pebbles",
  SFR: "pool",
  LFR: "pool",
  GFR: "pebbles",
  MSR: "salt",
  HPR: "pipes",
  Other: "rods",
};

/**
 * Schematic (not to scale) reactor vessel: capsule outline, coolant tint and a
 * core pattern that hints at the technology — fuel rods, TRISO pebbles,
 * liquid-metal pool, molten salt or heat pipes.
 */
export function FamilyGlyph({ family, size = 56 }: { family: ReactorFamily; size?: number }) {
  const c = FAMILY_COLOR[family];
  const core = CORE[family];
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 48 60" aria-hidden>
      <rect x="9" y="3" width="30" height="54" rx="15" fill={c} fillOpacity="0.12" stroke={c} strokeWidth="2" />
      {core === "rods" &&
        [16, 21, 26, 31].map((x) => <rect key={x} x={x - 1.4} y="24" width="2.8" height="20" rx="1.2" fill={c} />)}
      {core === "pebbles" &&
        [
          [18, 26], [24, 24], [30, 26], [16, 32], [22, 31], [28, 31], [33, 33], [19, 38], [25, 37], [31, 39], [22, 44], [28, 44],
        ].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.6" fill={c} fillOpacity={0.55 + ((x + y) % 3) * 0.15} />)}
      {core === "pool" && (
        <>
          <path d="M11 22 H37 V43 a13 13 0 0 1 -26 0 Z" fill={c} fillOpacity="0.35" />
          {[18, 24, 30].map((x) => <rect key={x} x={x - 2} y="27" width="4" height="15" rx="1.5" fill={c} />)}
        </>
      )}
      {core === "salt" &&
        [26, 32, 38, 44].map((y) => (
          <path key={y} d={`M13 ${y} q5.5 -4 11 0 t11 0`} fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" />
        ))}
      {core === "pipes" && (
        <>
          <rect x="16" y="32" width="16" height="14" rx="3" fill={c} fillOpacity="0.5" />
          {[18, 22, 26, 30].map((x) => <line key={x} x1={x} y1="12" x2={x} y2="44" stroke={c} strokeWidth="1.8" strokeLinecap="round" />)}
        </>
      )}
      <line x1="16" y1="14" x2="32" y2="14" stroke={c} strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
