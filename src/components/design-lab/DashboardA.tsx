"use client";

type Props = { accent: string; dark: boolean };

export function DashboardA({ accent, dark }: Props) {
  const primary = accent === "yellow" ? "#FDB515" : "#17499F";
  const bg = dark ? "#111" : "var(--bg)";
  const fg = dark ? "#f6f6ef" : "var(--fg)";
  const card = dark ? "#1a1a1a" : "#fff";
  const border = dark ? "rgba(255,255,255,0.08)" : "var(--border)";

  return (
    <div style={{ minHeight: "100%", background: bg, color: fg, padding: 40, fontFamily: "var(--font-body)" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div>
          <p style={{ fontSize: 12, color: dark ? "rgba(255,255,255,0.5)" : "var(--fg-subtle)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
            Project
          </p>
          <h1 style={{ marginTop: 6, fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700 }}>Default Project</h1>
        </div>
        <span style={{ fontSize: 13, color: primary, fontWeight: 600 }}>Last 30 days</span>
      </header>
      <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
        {[
          { k: "Spend (priced)", v: "$412.08" },
          { k: "Input tokens", v: "1.82M" },
          { k: "Output tokens", v: "640k" },
        ].map((x) => (
          <div key={x.k} style={{ borderRadius: 20, border: `1px solid ${border}`, background: card, padding: 20 }}>
            <p style={{ fontSize: 12, color: dark ? "rgba(255,255,255,0.55)" : "var(--fg-muted)" }}>{x.k}</p>
            <p style={{ marginTop: 8, fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700 }}>{x.v}</p>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 20, borderRadius: 20, border: `1px solid ${border}`, background: card, padding: 20 }}>
        <p style={{ fontSize: 14, fontWeight: 600 }}>Deliverables</p>
        <p style={{ marginTop: 8, fontSize: 13, color: dark ? "rgba(255,255,255,0.6)" : "var(--fg-muted)" }}>
          USD per 1k output characters · linked usage events
        </p>
        <div style={{ marginTop: 16, fontSize: 13, opacity: 0.85 }}>Wireframe — connect to live API in app dashboard.</div>
      </div>
    </div>
  );
}
