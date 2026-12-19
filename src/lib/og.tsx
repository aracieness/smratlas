import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** Shared 1200×630 social card: brand bar, kicker pill, title, subtitle, stat row. */
export function ogCard({
  kicker,
  kickerColor = "#00A6A6",
  title,
  subtitle,
  stats = [],
}: {
  kicker: string;
  kickerColor?: string;
  title: string;
  subtitle?: string;
  stats?: [string, string][];
}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #102333 0%, #0b3a57 60%, #005689 100%)",
          color: "#F3F7FA",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: "#0067A5", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 26, height: 26, borderRadius: 13, border: "4px solid #F3F7FA", display: "flex" }} />
          </div>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 700 }}>
            SMR <span style={{ color: "#4cb7de", marginLeft: 8 }}>Atlas</span>
          </div>
          <div style={{ marginLeft: "auto", fontSize: 22, color: "#9fb4c4" }}>smratlas.com</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 18px", borderRadius: 999, background: "rgba(255,255,255,0.08)", fontSize: 24, fontWeight: 600 }}>
              <div style={{ width: 14, height: 14, borderRadius: 7, background: kickerColor }} />
              {kicker}
            </div>
          </div>
          <div style={{ fontSize: title.length > 40 ? 58 : 70, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1.5, maxWidth: 1050 }}>{title}</div>
          {subtitle && <div style={{ fontSize: 28, color: "#c4d3de", maxWidth: 1000 }}>{subtitle}</div>}
        </div>

        <div style={{ display: "flex", gap: 48, borderTop: "2px solid rgba(255,255,255,0.12)", paddingTop: 24 }}>
          {stats.map(([k, v]) => (
            <div key={k} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 20, color: "#9fb4c4" }}>{k}</div>
              <div style={{ fontSize: 36, fontWeight: 700 }}>{v}</div>
            </div>
          ))}
          <div style={{ marginLeft: "auto", display: "flex", alignSelf: "flex-end", height: 8, width: 260, borderRadius: 4, background: "linear-gradient(90deg, #35B86B, #00A6A6, #F0A52B, #E66B45)" }} />
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
