"use client";

type Props = { accent: string; dark: boolean };

export function LandingB({ accent, dark }: Props) {
  const primary = accent === "yellow" ? "#FDB515" : "#17499F";
  const bg = dark ? "#0a1628" : "#17499F";
  const fg = "#fff";
  const panel = dark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.12)";

  return (
    <div
      style={{
        minHeight: "100%",
        background: accent === "yellow" ? "#111" : bg,
        color: fg,
        display: "grid",
        gridTemplateColumns: "1.1fr 1fr",
        fontFamily: "var(--font-body)",
      }}
    >
      <div style={{ padding: 56, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 52, lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.03em" }}>
          Measure tokens. Price outputs. Ship with confidence.
        </h1>
        <p style={{ marginTop: 20, fontSize: 17, lineHeight: 1.5, opacity: 0.88, maxWidth: 480 }}>
          Ingest normalized events from your stack, snapshot pricing at write time, and roll up to orgs and projects.
        </p>
      </div>
      <div style={{ padding: 48, display: "flex", alignItems: "center" }}>
        <div
          style={{
            width: "100%",
            borderRadius: 24,
            background: panel,
            border: "1px solid rgba(255,255,255,0.18)",
            padding: 28,
            backdropFilter: "blur(8px)",
          }}
        >
          <p style={{ fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", opacity: 0.75 }}>Live preview</p>
          <p style={{ marginTop: 12, fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700 }}>gpt-4o-mini · last 7d</p>
          <div style={{ marginTop: 20, height: 4, borderRadius: 99, background: "rgba(255,255,255,0.15)" }}>
            <div style={{ width: "62%", height: "100%", borderRadius: 99, background: accent === "yellow" ? primary : "#FDB515" }} />
          </div>
          <p style={{ marginTop: 16, fontSize: 14, opacity: 0.85 }}>$184.22 inferred · 2.4M output tokens</p>
        </div>
      </div>
    </div>
  );
}
