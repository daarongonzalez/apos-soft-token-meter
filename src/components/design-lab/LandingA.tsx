"use client";

type Props = { accent: string; dark: boolean };

export function LandingA({ accent, dark }: Props) {
  const primary = accent === "yellow" ? "#FDB515" : "#17499F";
  const bg = dark ? "#111" : "var(--paper)";
  const fg = dark ? "#f6f6ef" : "#000";
  const muted = dark ? "rgba(246,246,239,0.65)" : "var(--fg-muted)";

  return (
    <div style={{ minHeight: "100%", background: bg, color: fg, padding: 56, fontFamily: "var(--font-body)" }}>
      <div style={{ maxWidth: 720 }}>
        <p style={{ fontSize: 13, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: primary }}>
          Apostrophe Software
        </p>
        <h1 style={{ marginTop: 16, fontFamily: "var(--font-display)", fontSize: 56, lineHeight: 1.05, fontWeight: 700, letterSpacing: "-0.02em" }}>
          AI cost observability for serious teams.
        </h1>
        <p style={{ marginTop: 20, fontSize: 18, lineHeight: 1.55, color: muted, maxWidth: 560 }}>
          Token Meter records usage, applies your pricing table, and compares spend to final outputs so every deliverable has a story.
        </p>
        <div style={{ marginTop: 36, display: "flex", gap: 12 }}>
          <span
            style={{
              display: "inline-flex",
              padding: "14px 22px",
              borderRadius: 16,
              background: primary,
              color: accent === "yellow" ? "#111" : "#fff",
              fontWeight: 600,
              fontSize: 15,
            }}
          >
            Request access
          </span>
          <span
            style={{
              display: "inline-flex",
              padding: "14px 22px",
              borderRadius: 16,
              border: `1.5px solid ${dark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.12)"}`,
              fontWeight: 600,
              fontSize: 15,
            }}
          >
            View product tour
          </span>
        </div>
      </div>
    </div>
  );
}
