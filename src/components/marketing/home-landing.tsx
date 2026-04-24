import type { CSSProperties } from "react";
import Link from "next/link";

const NAVY = "#17499F";
const YELLOW = "#FDB515";

type HomeLandingProps = {
  authenticated: boolean;
};

export function HomeLanding({ authenticated }: HomeLandingProps) {
  const dark = false;
  const primary = NAVY;
  const primaryFg = "#fff";

  const bg = dark ? "#0F1115" : "#F6F6EF";
  const bg2 = dark ? "#15181F" : "#FFFFFF";
  const fg = dark ? "#F5F5F0" : "#000";
  const fgMuted = dark ? "#A8A8A0" : "#4C4C4C";
  const fgSubtle = dark ? "#6E7078" : "#7F7F7F";
  const border = dark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.12)";
  const borderSoft = dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";

  const btnPrimary = btn(primary, primaryFg);
  const btnGhostStyle = btnGhost(fg, border);

  return (
    <div
      className="min-h-screen font-sans"
      style={{ background: bg, color: fg, fontFamily: "var(--font-body)" }}
    >
      <header
        className="sticky top-0 z-10 border-b backdrop-blur-[10px]"
        style={{
          background: dark ? "rgba(15,17,21,0.85)" : "rgba(246,246,239,0.9)",
          borderBottomColor: borderSoft,
        }}
      >
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-10 gap-y-3 px-4 py-3.5 sm:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:flex-none">
            <LogoMark size={26} dark={dark} />
            <div
              className="font-display text-lg font-bold leading-none tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Apostrophe
            </div>
          </div>
          <nav
            className="order-3 flex w-full flex-wrap gap-x-7 gap-y-2 text-sm sm:order-none sm:flex-1 sm:justify-center lg:w-auto"
            style={{ fontSize: 14 }}
          >
            <a className="text-inherit no-underline" href="#problem">
              Product
            </a>
            <a className="text-inherit no-underline" href="#dashboard-preview">
              Integrations
            </a>
            <a className="text-inherit no-underline" href="#dashboard-preview">
              Docs
            </a>
            <a className="text-inherit no-underline" href="#problem">
              Pricing
            </a>
            <a className="text-inherit no-underline" href="#footer">
              Changelog
            </a>
          </nav>
          <div className="flex items-center gap-3.5">
            {authenticated ? (
              <Link href="/dashboard" className="text-inherit no-underline" style={{ fontSize: 14 }}>
                Dashboard
              </Link>
            ) : (
              <Link href="/login" className="text-inherit no-underline" style={{ fontSize: 14 }}>
                Sign in
              </Link>
            )}
            {authenticated ? (
              <Link href="/dashboard" style={{ ...btnPrimary, textDecoration: "none" }}>
                Go to dashboard
              </Link>
            ) : (
              <Link href="/register" style={{ ...btnPrimary, textDecoration: "none" }}>
                Start for free
              </Link>
            )}
          </div>
        </div>
      </header>

      <section className="px-4 pb-10 pt-12 sm:px-8 sm:pb-10 sm:pt-20">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <div>
            <div style={eyebrow(primary)}>
              <span
                className="inline-block rounded-full"
                style={{ width: 6, height: 6, background: primary }}
              />
              AI cost observability · v1.0
            </div>
            <h1
              className="mb-6 mt-0 max-w-[20ch] font-display font-extrabold tracking-tight text-balance"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
                lineHeight: 1.02,
                letterSpacing: "-0.035em",
              }}
            >
              Every token,
              <br />
              accounted for.
            </h1>
            <p
              className="mb-9 max-w-[520px] text-[19px] leading-[1.55]"
              style={{ color: fgMuted }}
            >
              A metering layer that sits between your services and Claude, GPT-4, and Gemini — so your
              engineering team knows exactly what every prompt costs, per project, in real time.
            </p>
            <div className="mb-12 flex flex-wrap items-center gap-3">
              {authenticated ? (
                <Link
                  href="/dashboard"
                  style={{ ...btnPrimary, padding: "14px 24px", fontSize: 15, textDecoration: "none" }}
                >
                  Go to dashboard
                </Link>
              ) : (
                <Link
                  href="/register"
                  style={{ ...btnPrimary, padding: "14px 24px", fontSize: 15, textDecoration: "none" }}
                >
                  Start free · 10M tokens
                </Link>
              )}
              <Link
                href="#dashboard-preview"
                style={{ ...btnGhostStyle, textDecoration: "none" }}
              >
                <Icon name="code" size={16} />
                Read the docs
              </Link>
            </div>

            <div
              className="flex flex-wrap gap-10 border-t pt-7 sm:gap-12"
              style={{ borderTopColor: borderSoft }}
            >
              <Stat label="Providers" value="3" sub="Claude · GPT · Gemini" fg={fg} fgMuted={fgSubtle} />
              <Stat
                label="Latency added"
                value="<4ms"
                sub="p95, edge proxy"
                fg={fg}
                fgMuted={fgSubtle}
              />
              <Stat label="Ingest" value="1.2B" sub="tokens / day" fg={fg} fgMuted={fgSubtle} />
            </div>
          </div>

          <HeroTerminal bg2={bg2} fg={fg} fgMuted={fgMuted} border={border} primary={primary} yellow={YELLOW} />
        </div>
      </section>

      <section className="border-b px-4 py-6 pb-14 sm:px-8" style={{ borderBottomColor: borderSoft }}>
        <div className="mx-auto flex max-w-[1280px] flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-12">
          <div
            className="text-[13px] font-semibold uppercase tracking-wider"
            style={{ color: fgSubtle, letterSpacing: "0.06em" }}
          >
            Metering for teams at
          </div>
          <div
            className="flex flex-wrap gap-x-8 gap-y-2 font-display text-[17px] font-bold tracking-tight opacity-75"
            style={{ color: fgSubtle, fontFamily: "var(--font-display)" }}
          >
            <span>NORTHWIND</span>
            <span className="font-normal italic">ledgerworks</span>
            <span>OAKFIELD/</span>
            <span>PARALLEL.CO</span>
            <span>Bramble</span>
            <span>VERDANT</span>
          </div>
        </div>
      </section>

      <section id="problem" className="px-4 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-14 max-w-[720px]">
            <div style={eyebrow(primary)}>The problem</div>
            <h2
              className="mb-5 mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl"
              style={{
                fontFamily: "var(--font-display)",
                lineHeight: 1.05,
                letterSpacing: "-0.03em",
              }}
            >
              Your AI bill keeps arriving after the decisions that caused it.
            </h2>
            <p className="text-lg leading-[1.55]" style={{ color: fgMuted }}>
              By the time finance pings you about the invoice, the prompt that 10× your spend has been
              in production for three weeks. Meter fixes the feedback loop.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <Pain
              fgMuted={fgMuted}
              bg2={bg2}
              border={border}
              accent={primary}
              num="01"
              title="Invoices arrive 30 days late"
              body="Provider dashboards are delayed and aggregated. You find out about the runaway prompt when the bill clears."
            />
            <Pain
              fgMuted={fgMuted}
              bg2={bg2}
              border={border}
              accent={primary}
              num="02"
              title="No project-level attribution"
              body="One API key, twelve features, zero breakdown. Who shipped the regression that doubled output tokens?"
            />
            <Pain
              fgMuted={fgMuted}
              bg2={bg2}
              border={border}
              accent={primary}
              num="03"
              title="Model pricing changes silently"
              body="Anthropic cuts a price. Google raises one. You don't notice until forecasts drift. Meter tracks every change."
            />
          </div>
        </div>
      </section>

      <section id="dashboard-preview" className="px-4 pb-24 pt-10 sm:px-8 sm:pb-28">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-[640px]">
              <div style={eyebrow(primary)}>What you see</div>
              <h2
                className="mb-4 mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
                style={{
                  fontFamily: "var(--font-display)",
                  lineHeight: 1.05,
                  letterSpacing: "-0.03em",
                }}
              >
                One dashboard per&nbsp;project. Or all of them at once.
              </h2>
              <p className="text-[17px] leading-[1.55]" style={{ color: fgMuted }}>
                Drill from org-wide spend to a single call trace. Every metric updates within 500ms of
                the request completing.
              </p>
            </div>
            <Link href="/dashboard" style={{ ...btnGhostStyle, textDecoration: "none" }}>
              <Icon name="external" size={15} /> Live demo
            </Link>
          </div>

          <DashboardPreview
            bg2={bg2}
            fg={fg}
            fgMuted={fgMuted}
            border={border}
            borderSoft={borderSoft}
            primary={primary}
            yellow={YELLOW}
            dark={dark}
          />
        </div>
      </section>

      <footer
        id="footer"
        className="border-t px-4 py-10 sm:px-8"
        style={{ borderTopColor: borderSoft, background: bg }}
      >
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-8">
          <div className="flex items-center gap-2.5">
            <LogoMark size={22} dark={dark} />
            <span className="text-[13px]" style={{ color: fgMuted }}>
              © 2026 Apostrophe Software · Meter is a product of the Apostrophe suite
            </span>
          </div>
          <div className="flex flex-wrap gap-6 text-[13px]" style={{ color: fgMuted }}>
            <a className="text-inherit no-underline" href="#footer">
              Status
            </a>
            <a className="text-inherit no-underline" href="#footer">
              Security
            </a>
            <a className="text-inherit no-underline" href="#footer">
              Privacy
            </a>
            <a className="text-inherit no-underline" href="#footer">
              Terms
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  fg,
  fgMuted,
}: {
  label: string;
  value: string;
  sub: string;
  fg: string;
  fgMuted: string;
}) {
  return (
    <div>
      <div
        className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider"
        style={{ color: fgMuted, letterSpacing: "0.08em" }}
      >
        {label}
      </div>
      <div
        className="font-display text-[32px] font-bold leading-none tracking-tight"
        style={{ fontFamily: "var(--font-display)", color: fg }}
      >
        {value}
      </div>
      <div className="mt-1 text-xs" style={{ color: fgMuted }}>
        {sub}
      </div>
    </div>
  );
}

function Pain({
  num,
  title,
  body,
  fgMuted,
  bg2,
  border,
  accent,
}: {
  num: string;
  title: string;
  body: string;
  fgMuted: string;
  bg2: string;
  border: string;
  accent: string;
}) {
  return (
    <div
      className="rounded-3xl border p-7"
      style={{ background: bg2, borderColor: border, borderWidth: 1, borderStyle: "solid" }}
    >
      <div
        className="mb-5 font-display text-sm font-bold tracking-tight"
        style={{ fontFamily: "var(--font-display)", color: accent, letterSpacing: "-0.01em" }}
      >
        {num}
      </div>
      <h3
        className="mb-2.5 mt-0 font-display text-[22px] font-bold leading-tight tracking-tight"
        style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
      >
        {title}
      </h3>
      <p className="m-0 text-[15px] leading-[1.55]" style={{ color: fgMuted }}>
        {body}
      </p>
    </div>
  );
}

function HeroTerminal({
  bg2,
  fg,
  fgMuted,
  border,
  primary,
  yellow,
}: {
  bg2: string;
  fg: string;
  fgMuted: string;
  border: string;
  primary: string;
  yellow: string;
}) {
  return (
    <div className="relative min-w-0">
      <div
        className="overflow-hidden rounded-[20px] border shadow-xl"
        style={{
          background: bg2,
          borderColor: border,
          boxShadow: "0 24px 60px -20px rgba(0,0,0,0.20), 0 8px 20px -8px rgba(0,0,0,0.08)",
        }}
      >
        <div
          className="flex items-center gap-2 border-b px-4 py-3"
          style={{ borderBottomColor: border }}
        >
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: "#FF5F57" }} />
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: "#FEBC2E" }} />
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: "#28C840" }} />
          <div
            className="flex-1 text-center font-mono text-xs"
            style={{ fontFamily: "var(--font-mono)", color: fgMuted }}
          >
            app.tsx · meter-sdk
          </div>
        </div>
        <pre
          className="m-0 overflow-auto whitespace-pre p-5 font-mono text-[13px] leading-[1.7]"
          style={{ fontFamily: "var(--font-mono)", color: fg }}
        >
          <span style={{ color: fgMuted }}>{`// Wrap any LLM client.\n`}</span>
          <span style={{ color: primary, fontWeight: 600 }}>import</span>
          {" { "}
          <span style={{ color: yellow }}>meter</span>
          {" } "}
          <span style={{ color: primary, fontWeight: 600 }}>from</span>
          {" "}
          <span style={{ color: "#00B066" }}>&apos;@apostrophe/meter&apos;</span>
          {"\n"}
          <span style={{ color: primary, fontWeight: 600 }}>import</span>
          {" { "}Anthropic{" } "}
          <span style={{ color: primary, fontWeight: 600 }}>from</span>
          {" "}
          <span style={{ color: "#00B066" }}>&apos;@anthropic-ai/sdk&apos;</span>
          {"\n\n"}
          <span style={{ color: primary, fontWeight: 600 }}>const</span>
          {" "}
          <span style={{ color: yellow }}>claude</span>
          {" = "}
          <span style={{ color: fgMuted }}>meter</span>
          {"("}
          <span style={{ color: primary, fontWeight: 600 }}>new</span>
          {" Anthropic(), {\n"}
          {"  project: "}
          <span style={{ color: "#00B066" }}>&apos;search-agent&apos;</span>
          {",\n"}
          {"  env: "}
          <span style={{ color: "#00B066" }}>&apos;production&apos;</span>
          {",\n"}
          {"  budget: { daily: "}
          <span style={{ color: "#FDB515" }}>250</span>
          {" },\n"}
          {"})\n\n"}
          <span style={{ color: fgMuted }}>{`// ...then call it like you always have.\n`}</span>
          <span style={{ color: primary, fontWeight: 600 }}>await</span>
          {" claude.messages."}
          <span style={{ color: yellow }}>create</span>
          {"({ ... })"}
        </pre>
        <div
          className="flex items-center gap-3.5 border-t px-5 py-3.5 font-mono text-xs"
          style={{ borderTopColor: border, fontFamily: "var(--font-mono)" }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: "#00B066", boxShadow: "0 0 0 3px rgba(0,176,102,0.2)" }}
          />
          <span style={{ color: fgMuted }}>LIVE</span>
          <span style={{ color: fg }}>claude-opus-4</span>
          <span style={{ color: fgMuted }}>·</span>
          <span style={{ color: fg }}>2,814 tok in / 932 out</span>
          <span className="flex-1" />
          <span className="font-bold" style={{ color: primary }}>
            $0.0847
          </span>
        </div>
      </div>

      <div
        className="absolute -bottom-7 -right-4 hidden max-w-[calc(100%-1rem)] rounded-[18px] p-4 shadow-lg sm:flex sm:items-center sm:gap-3.5"
        style={{
          background: fg === "#000" ? "#191919" : "#F5F5F0",
          color: fg === "#000" ? "#fff" : "#000",
          boxShadow: "0 20px 40px -10px rgba(0,0,0,0.25)",
        }}
      >
        <div
          className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl text-black"
          style={{ background: yellow }}
        >
          <Icon name="flame" size={20} />
        </div>
        <div>
          <div
            className="text-[11px] font-semibold uppercase tracking-wider opacity-70"
            style={{ letterSpacing: "0.08em" }}
          >
            Budget alert
          </div>
          <div className="font-display text-[15px] font-bold" style={{ fontFamily: "var(--font-display)" }}>
            search-agent · 84% of $250
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardPreview({
  bg2,
  fg,
  fgMuted,
  border,
  borderSoft,
  primary,
  yellow,
  dark,
}: {
  bg2: string;
  fg: string;
  fgMuted: string;
  border: string;
  borderSoft: string;
  primary: string;
  yellow: string;
  dark: boolean;
}) {
  const spendData = [28, 34, 31, 42, 38, 45, 52, 48, 56, 62, 58, 71, 68, 74];
  const inputData = [120, 145, 132, 180, 165, 190];
  const outputData = [48, 52, 44, 62, 58, 70];
  return (
    <div
      className="rounded-[28px] border p-6 shadow-2xl"
      style={{
        background: bg2,
        borderColor: border,
        boxShadow: "0 40px 100px -40px rgba(0,0,0,0.25), 0 16px 30px -12px rgba(0,0,0,0.08)",
      }}
    >
      <div
        className="mb-5 flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-center sm:justify-between"
        style={{ borderBottomColor: borderSoft }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-[30px] w-[30px] items-center justify-center rounded-lg text-white"
            style={{ background: primary }}
          >
            <Icon name="folder" size={15} />
          </div>
          <div>
            <div
              className="font-display text-[17px] font-bold tracking-tight"
              style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.01em" }}
            >
              search-agent · production
            </div>
            <div className="text-xs" style={{ color: fgMuted }}>
              Last 14 days · 3 models · 184K requests
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs" style={{ color: fgMuted }}>
          {["24h", "7d", "14d", "30d", "Custom"].map((t, i) => (
            <span
              key={t}
              className="cursor-pointer rounded-full px-3 py-1.5"
              style={{
                background: i === 2 ? primary : "transparent",
                color: i === 2 ? "#fff" : fgMuted,
                fontWeight: i === 2 ? 600 : 400,
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi
          label="Total spend"
          value="$2,847.12"
          delta="+14.2%"
          positive={false}
          fgMuted={fgMuted}
          borderSoft={borderSoft}
        />
        <Kpi
          label="Input tokens"
          value="42.1M"
          delta="+8.1%"
          positive
          fgMuted={fgMuted}
          borderSoft={borderSoft}
        />
        <Kpi
          label="Output tokens"
          value="9.8M"
          delta="+22.4%"
          positive={false}
          fgMuted={fgMuted}
          borderSoft={borderSoft}
        />
        <Kpi
          label="Avg $ / request"
          value="$0.015"
          delta="-3.2%"
          positive
          fgMuted={fgMuted}
          borderSoft={borderSoft}
        />
      </div>

      <div
        className="mb-5 rounded-2xl border p-5"
        style={{ borderColor: borderSoft, borderWidth: 1, borderStyle: "solid" }}
      >
        <div className="mb-3.5 flex flex-col justify-between gap-3 sm:flex-row">
          <div>
            <div className="text-[13px] font-semibold" style={{ color: fg }}>
              Spend over time
            </div>
            <div className="text-[11px]" style={{ color: fgMuted }}>
              Stacked by provider · USD
            </div>
          </div>
          <div className="flex flex-wrap gap-3.5 text-[11px]" style={{ color: fgMuted }}>
            <Legend color={primary} label="Claude" />
            <Legend color={yellow} label="GPT-4o" />
            <Legend color="#00B066" label="Gemini" />
          </div>
        </div>
        <AreaChart
          data={spendData}
          height={140}
          stroke={primary}
          fill={dark ? "rgba(23,73,159,0.25)" : "rgba(23,73,159,0.12)"}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]">
        <TopPromptsTable fg={fg} fgMuted={fgMuted} borderSoft={borderSoft} primary={primary} />
        <div
          className="rounded-2xl border p-5"
          style={{ borderColor: borderSoft, borderWidth: 1, borderStyle: "solid" }}
        >
          <div className="mb-1 text-[13px] font-semibold">Input vs output</div>
          <div className="mb-4 text-[11px]" style={{ color: fgMuted }}>
            Last 6 hours · tokens (millions)
          </div>
          <StackedArea
            input={inputData}
            output={outputData}
            height={130}
            colorIn={primary}
            colorOut={yellow}
          />
          <div className="mt-4 flex flex-wrap gap-5 text-xs">
            <Legend color={primary} label="Input · 42.1M" />
            <Legend color={yellow} label="Output · 9.8M" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  delta,
  positive,
  fgMuted,
  borderSoft,
}: {
  label: string;
  value: string;
  delta: string;
  positive: boolean;
  fgMuted: string;
  borderSoft: string;
}) {
  return (
    <div
      className="rounded-[14px] border p-4"
      style={{ borderColor: borderSoft, borderWidth: 1, borderStyle: "solid" }}
    >
      <div
        className="text-[11px] font-semibold uppercase tracking-wider"
        style={{ color: fgMuted, letterSpacing: "0.06em" }}
      >
        {label}
      </div>
      <div
        className="my-2 font-display text-2xl font-bold tracking-tight"
        style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
      >
        {value}
      </div>
      <div
        className="flex items-center gap-1 text-xs"
        style={{ color: positive ? "#00B066" : "#FF4848" }}
      >
        <Icon name={positive ? "arrow-down" : "arrow-up"} size={12} />
        {delta} vs prev
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-block h-2 w-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

function TopPromptsTable({
  fg,
  fgMuted,
  borderSoft,
  primary,
}: {
  fg: string;
  fgMuted: string;
  borderSoft: string;
  primary: string;
}) {
  const rows = [
    { t: "search/synthesize_answer", m: "claude-opus-4", c: "18,420", cost: "$412.80" },
    { t: "search/rerank_documents", m: "gpt-4o-mini", c: "142,118", cost: "$284.24" },
    { t: "support/classify_intent", m: "gemini-1.5-flash", c: "98,202", cost: "$196.40" },
    { t: "search/query_rewrite", m: "claude-haiku", c: "71,008", cost: "$142.01" },
    { t: "onboard/generate_brief", m: "claude-opus-4", c: "1,248", cost: "$124.78" },
  ];
  return (
    <div
      className="rounded-2xl border p-5"
      style={{ borderColor: borderSoft, borderWidth: 1, borderStyle: "solid" }}
    >
      <div className="mb-3.5 flex justify-between">
        <div>
          <div className="text-[13px] font-semibold">Top spend by prompt</div>
          <div className="text-[11px]" style={{ color: fgMuted }}>
            Ranked by total cost · 14d
          </div>
        </div>
      </div>
      <div
        className="grid grid-cols-[1.8fr_1fr_0.8fr_0.8fr] gap-3 border-b pb-2.5 text-[10px] font-semibold uppercase tracking-wider"
        style={{ color: fgMuted, letterSpacing: "0.08em", borderBottomColor: borderSoft }}
      >
        <span>Prompt</span>
        <span>Model</span>
        <span className="text-right">Calls</span>
        <span className="text-right">Cost</span>
      </div>
      {rows.map((r, i) => (
        <div
          key={r.t}
          className="grid grid-cols-[1.8fr_1fr_0.8fr_0.8fr] items-center gap-3 py-3 text-[13px]"
          style={{
            borderBottom: i < rows.length - 1 ? `1px solid ${borderSoft}` : "none",
          }}
        >
          <span className="font-mono text-xs" style={{ fontFamily: "var(--font-mono)", color: fg }}>
            {r.t}
          </span>
          <span className="text-xs" style={{ color: fgMuted }}>
            {r.m}
          </span>
          <span className="text-right tabular-nums text-xs" style={{ color: fgMuted }}>
            {r.c}
          </span>
          <span
            className="text-right text-sm font-semibold tabular-nums"
            style={{ color: primary, fontVariantNumeric: "tabular-nums" }}
          >
            {r.cost}
          </span>
        </div>
      ))}
    </div>
  );
}

function AreaChart({
  data,
  height,
  stroke,
  fill,
}: {
  data: number[];
  height: number;
  stroke: string;
  fill: string;
}) {
  const w = 1160;
  const h = height;
  const padX = 8;
  const padY = 8;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  let d = `M ${padX} ${padY + innerH} `;
  data.forEach((v, i) => {
    const x = padX + (i / Math.max(data.length - 1, 1)) * innerW;
    const y = padY + innerH - ((v - min) / span) * innerH;
    d += `L ${x} ${y} `;
  });
  d += `L ${padX + innerW} ${padY + innerH} Z`;
  const points = data
    .map((v, i) => {
      const x = padX + (i / Math.max(data.length - 1, 1)) * innerW;
      const y = padY + innerH - ((v - min) / span) * innerH;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className="w-full"
      style={{ height, display: "block" }}
      aria-hidden
    >
      <path d={d} fill={fill} stroke="none" />
      <polyline points={points} fill="none" stroke={stroke} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function StackedArea({
  input,
  output,
  height,
  colorIn,
  colorOut,
}: {
  input: number[];
  output: number[];
  height: number;
  colorIn: string;
  colorOut: string;
}) {
  const w = 460;
  const h = height;
  const padX = 6;
  const padY = 6;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2;
  const n = Math.max(input.length, output.length);
  const sums = input.map((v, i) => v + (output[i] ?? 0));
  const max = Math.max(...sums, 1);
  const xAt = (i: number) => padX + (i / Math.max(n - 1, 1)) * innerW;
  const yAt = (val: number) => padY + innerH - (val / max) * innerH;

  let dBottom = `M ${xAt(0)} ${padY + innerH} `;
  input.forEach((v, i) => {
    dBottom += `L ${xAt(i)} ${yAt(v)} `;
  });
  dBottom += `L ${xAt(n - 1)} ${padY + innerH} Z`;

  const stackedTop = input.map((v, i) => v + (output[i] ?? 0));
  let dStack = `M ${xAt(0)} ${yAt(input[0] ?? 0)} `;
  stackedTop.forEach((v, i) => {
    dStack += `L ${xAt(i)} ${yAt(v)} `;
  });
  for (let i = n - 1; i >= 0; i--) {
    dStack += `L ${xAt(i)} ${yAt(input[i] ?? 0)} `;
  }
  dStack += "Z";

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="xMidYMid meet"
      className="w-full max-w-full"
      style={{ height, display: "block" }}
      aria-hidden
    >
      <path d={dBottom} fill={colorIn} fillOpacity={0.2} stroke={colorIn} strokeWidth="1.5" />
      <path
        d={dStack}
        fill={colorOut}
        fillOpacity={0.25}
        stroke={colorOut}
        strokeWidth="1.5"
        style={{ mixBlendMode: "multiply" }}
      />
    </svg>
  );
}

function LogoMark({ size, dark: _dark }: { size: number; dark: boolean }) {
  return (
    <img
      src="/apostrophe-software-logo.svg"
      alt=""
      width={size}
      height={size}
      className="shrink-0 object-contain"
      style={{ width: size, height: size, display: "block" }}
    />
  );
}

function Icon({ name, size }: { name: string; size: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    style: { display: "block" as const },
    "aria-hidden": true as const,
  };
  switch (name) {
    case "code":
      return (
        <svg {...common}>
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case "external":
      return (
        <svg {...common}>
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
          <polyline points="15 3 21 3 21 9" />
          <line x1="10" y1="14" x2="21" y2="3" />
        </svg>
      );
    case "flame":
      return (
        <svg {...common}>
          <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
        </svg>
      );
    case "folder":
      return (
        <svg {...common}>
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "arrow-up":
      return (
        <svg {...common}>
          <line x1="12" y1="19" x2="12" y2="5" />
          <polyline points="5 12 12 5 19 12" />
        </svg>
      );
    case "arrow-down":
      return (
        <svg {...common}>
          <line x1="12" y1="5" x2="12" y2="19" />
          <polyline points="19 12 12 19 5 12" />
        </svg>
      );
    default:
      return <svg {...common} />;
  }
}

function btn(bg: string, fg: string): CSSProperties {
  return {
    border: 0,
    background: bg,
    color: fg,
    borderRadius: 9999,
    padding: "11px 20px",
    fontFamily: "var(--font-sans)",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "var(--shadow-btn-primary)",
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
  };
}

function btnGhost(fg: string, border: string): CSSProperties {
  return {
    border: `1px solid ${border}`,
    background: "transparent",
    color: fg,
    borderRadius: 9999,
    padding: "11px 18px",
    fontFamily: "var(--font-sans)",
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
  };
}

function eyebrow(color: string): CSSProperties {
  return {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    fontFamily: "var(--font-display)",
    fontWeight: 700,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    fontSize: 12,
    color,
  };
}
