"use client";

type Props = { accent: string; dark: boolean };

export function DashboardB({ accent, dark }: Props) {
  const primary = accent === "yellow" ? "#FDB515" : "#17499F";
  const bg = dark ? "#111" : "var(--paper-warm)";
  const fg = dark ? "#f6f6ef" : "var(--fg)";
  const card = dark ? "#1a1a1a" : "#fff";

  return (
    <div style={{ minHeight: "100%", background: bg, color: fg, padding: 40, fontFamily: "var(--font-body)" }}>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700 }}>Organization overview</h1>
      <p style={{ marginTop: 8, fontSize: 14, color: dark ? "rgba(255,255,255,0.55)" : "var(--fg-muted)" }}>
        All projects · rolled up token and cost totals
      </p>
      <div style={{ marginTop: 24, display: "grid", gap: 12 }}>
        {["Default Project", "Client portal", "Internal R&D"].map((name, i) => (
          <div
            key={name}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "16px 18px",
              borderRadius: 16,
              background: card,
              border: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "var(--border)"}`,
            }}
          >
            <span style={{ fontWeight: 600 }}>{name}</span>
            <span style={{ fontSize: 13, color: primary, fontWeight: 600 }}>
              ${(120 + i * 44).toFixed(0)} · {8 + i * 3}k events
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
