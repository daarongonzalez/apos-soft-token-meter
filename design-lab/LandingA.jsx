function LandingA({ accent = 'navy', dark = false }) {
  const NAVY = '#17499F';
  const YELLOW = '#FDB515';
  const primary = accent === 'yellow' ? YELLOW : NAVY;
  const primaryFg = accent === 'yellow' ? '#000' : '#fff';

  const bg = dark ? '#0F1115' : '#F6F6EF';
  const bg2 = dark ? '#15181F' : '#FFFFFF';
  const fg = dark ? '#F5F5F0' : '#000';
  const fgMuted = dark ? '#A8A8A0' : '#4C4C4C';
  const fgSubtle = dark ? '#6E7078' : '#7F7F7F';
  const border = dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.12)';
  const borderSoft = dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';

  return (
    <div style={{ background: bg, color: fg, fontFamily: 'var(--font-body)', minHeight: '100%' }}>
      {/* NAV */}
      <header style={{ position: 'sticky', top: 0, zIndex: 10, background: dark ? 'rgba(15,17,21,0.85)' : 'rgba(246,246,239,0.9)', backdropFilter: 'blur(10px)', borderBottom: `1px solid ${borderSoft}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '14px 32px', display: 'flex', alignItems: 'center', gap: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <LogoMark size={26} dark={dark}/>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, letterSpacing: '-0.02em', lineHeight: 1 }}>
              Apostrophe
            </div>
          </div>
          <nav style={{ display: 'flex', gap: 28, flex: 1, fontSize: 14 }}>
            <a style={{ color: fg, textDecoration: 'none' }}>Product</a>
            <a style={{ color: fg, textDecoration: 'none' }}>Integrations</a>
            <a style={{ color: fg, textDecoration: 'none' }}>Docs</a>
            <a style={{ color: fg, textDecoration: 'none' }}>Pricing</a>
            <a style={{ color: fg, textDecoration: 'none' }}>Changelog</a>
          </nav>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <a style={{ color: fg, textDecoration: 'none', fontSize: 14 }}>Sign in</a>
            <button style={btn(primary, primaryFg)}>Start for free</button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section style={{ padding: '80px 32px 40px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: 80, alignItems: 'center' }}>
          <div>
            <div style={eyebrow(primary)}>
              <span style={{ display: 'inline-block', width: 6, height: 6, background: primary, borderRadius: 99 }}/>
              AI cost observability · v1.0
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 72, lineHeight: 1.02, letterSpacing: '-0.035em', margin: '0 0 24px', textWrap: 'balance' }}>
              Every token,<br/>accounted for.
            </h1>
            <p style={{ fontSize: 19, lineHeight: 1.55, color: fgMuted, margin: '0 0 36px', maxWidth: 520 }}>
              A metering layer that sits between your services and Claude, GPT-4, and Gemini — so your engineering team knows exactly what every prompt costs, per project, in real time.
            </p>
            <div style={{ display: 'flex', gap: 12, marginBottom: 48, alignItems: 'center' }}>
              <button style={{ ...btn(primary, primaryFg), padding: '14px 24px', fontSize: 15 }}>
                Start free · 10M tokens
              </button>
              <button style={btnGhost(fg, border)}>
                <Icon name="code" size={16}/>
                Read the docs
              </button>
            </div>

            {/* Specimen strip */}
            <div style={{ display: 'flex', gap: 48, paddingTop: 28, borderTop: `1px solid ${borderSoft}` }}>
              <Stat label="Providers" value="3" sub="Claude · GPT · Gemini" fg={fg} fgMuted={fgSubtle}/>
              <Stat label="Latency added" value="<4ms" sub="p95, edge proxy" fg={fg} fgMuted={fgSubtle}/>
              <Stat label="Ingest" value="1.2B" sub="tokens / day" fg={fg} fgMuted={fgSubtle}/>
            </div>
          </div>

          <HeroTerminal bg2={bg2} fg={fg} fgMuted={fgMuted} border={border} primary={primary} yellow={YELLOW}/>
        </div>
      </section>

      {/* LOGO STRIP */}
      <section style={{ padding: '24px 32px 56px', borderBottom: `1px solid ${borderSoft}` }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 48 }}>
          <div style={{ fontSize: 13, color: fgSubtle, letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 600 }}>Metering for teams at</div>
          <div style={{ display: 'flex', gap: 44, flex: 1, color: fgSubtle, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, letterSpacing: '-0.01em', opacity: 0.75 }}>
            <span>NORTHWIND</span>
            <span style={{ fontStyle: 'italic', fontWeight: 400 }}>ledgerworks</span>
            <span>OAKFIELD/</span>
            <span>PARALLEL.CO</span>
            <span>Bramble</span>
            <span>VERDANT</span>
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <section style={{ padding: '96px 32px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ maxWidth: 720, marginBottom: 56 }}>
            <div style={eyebrow(primary)}>The problem</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 48, lineHeight: 1.05, letterSpacing: '-0.03em', margin: '12px 0 20px' }}>
              Your AI bill keeps arriving after the decisions that caused it.
            </h2>
            <p style={{ fontSize: 18, color: fgMuted, lineHeight: 1.55, margin: 0 }}>
              By the time finance pings you about the invoice, the prompt that 10× your spend has been in production for three weeks. Meter fixes the feedback loop.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
            <Pain
              fg={fg} fgMuted={fgMuted} bg2={bg2} border={border} accent={primary}
              num="01"
              title="Invoices arrive 30 days late"
              body="Provider dashboards are delayed and aggregated. You find out about the runaway prompt when the bill clears."
            />
            <Pain
              fg={fg} fgMuted={fgMuted} bg2={bg2} border={border} accent={primary}
              num="02"
              title="No project-level attribution"
              body="One API key, twelve features, zero breakdown. Who shipped the regression that doubled output tokens?"
            />
            <Pain
              fg={fg} fgMuted={fgMuted} bg2={bg2} border={border} accent={primary}
              num="03"
              title="Model pricing changes silently"
              body="Anthropic cuts a price. Google raises one. You don't notice until forecasts drift. Meter tracks every change."
            />
          </div>
        </div>
      </section>

      {/* DASHBOARD PREVIEW */}
      <section style={{ padding: '40px 32px 120px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
            <div style={{ maxWidth: 640 }}>
              <div style={eyebrow(primary)}>What you see</div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 44, lineHeight: 1.05, letterSpacing: '-0.03em', margin: '12px 0 16px' }}>
                One dashboard per&nbsp;project. Or all of them at once.
              </h2>
              <p style={{ fontSize: 17, color: fgMuted, lineHeight: 1.55, margin: 0 }}>
                Drill from org-wide spend to a single call trace. Every metric updates within 500ms of the request completing.
              </p>
            </div>
            <button style={btnGhost(fg, border)}>
              <Icon name="external" size={15}/> Live demo
            </button>
          </div>

          <DashboardPreview bg2={bg2} fg={fg} fgMuted={fgMuted} border={border} borderSoft={borderSoft} primary={primary} yellow={YELLOW} dark={dark}/>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: `1px solid ${borderSoft}`, padding: '40px 32px', background: bg }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 32, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <LogoMark size={22} dark={dark}/>
            <span style={{ fontSize: 13, color: fgMuted }}>© 2026 Apostrophe Software · Meter is a product of the Apostrophe suite</span>
          </div>
          <div style={{ display: 'flex', gap: 24, fontSize: 13, color: fgMuted }}>
            <a style={{ color: 'inherit' }}>Status</a>
            <a style={{ color: 'inherit' }}>Security</a>
            <a style={{ color: 'inherit' }}>Privacy</a>
            <a style={{ color: 'inherit' }}>Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// === Sub-components ===

function Stat({ label, value, sub, fg, fgMuted }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: fgMuted, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, marginBottom: 6 }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 32, letterSpacing: '-0.02em', color: fg, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 12, color: fgMuted, marginTop: 4 }}>{sub}</div>
    </div>
  );
}

function Pain({ num, title, body, fgMuted, bg2, border, accent }) {
  return (
    <div style={{ background: bg2, border: `1px solid ${border}`, borderRadius: 24, padding: 28 }}>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 14, color: accent, letterSpacing: '-0.01em', marginBottom: 20 }}>{num}</div>
      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22, letterSpacing: '-0.02em', margin: '0 0 10px', lineHeight: 1.15 }}>{title}</h3>
      <p style={{ fontSize: 15, lineHeight: 1.55, color: fgMuted, margin: 0 }}>{body}</p>
    </div>
  );
}

function HeroTerminal({ bg2, fg, fgMuted, border, primary, yellow }) {
  return (
    <div style={{ position: 'relative' }}>
      <div style={{ background: bg2, borderRadius: 20, border: `1px solid ${border}`, overflow: 'hidden', boxShadow: '0 24px 60px -20px rgba(0,0,0,0.20), 0 8px 20px -8px rgba(0,0,0,0.08)' }}>
        {/* window chrome */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', borderBottom: `1px solid ${border}` }}>
          <span style={{ width: 10, height: 10, borderRadius: 99, background: '#FF5F57' }}/>
          <span style={{ width: 10, height: 10, borderRadius: 99, background: '#FEBC2E' }}/>
          <span style={{ width: 10, height: 10, borderRadius: 99, background: '#28C840' }}/>
          <div style={{ flex: 1, textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 12, color: fgMuted }}>app.tsx · meter-sdk</div>
        </div>
        {/* code */}
        <pre style={{ margin: 0, padding: '24px 20px', fontFamily: 'var(--font-mono)', fontSize: 13, lineHeight: 1.7, color: fg, whiteSpace: 'pre', overflow: 'auto' }}>
<span style={{ color: fgMuted }}>{'// Wrap any LLM client.\n'}</span>
<span style={{ color: primary, fontWeight: 600 }}>import</span>{' { '}<span style={{ color: yellow }}>meter</span>{' } '}<span style={{ color: primary, fontWeight: 600 }}>from</span>{' '}<span style={{ color: '#00B066' }}>'@apostrophe/meter'</span>{'\n'}
<span style={{ color: primary, fontWeight: 600 }}>import</span>{' { '}Anthropic{' } '}<span style={{ color: primary, fontWeight: 600 }}>from</span>{' '}<span style={{ color: '#00B066' }}>'@anthropic-ai/sdk'</span>{'\n\n'}
<span style={{ color: primary, fontWeight: 600 }}>const</span>{' '}<span style={{ color: yellow }}>claude</span>{' = '}<span style={{ color: fgMuted }}>meter</span>{'('}<span style={{ color: primary, fontWeight: 600 }}>new</span>{' Anthropic(), {\n'}
{'  project: '}<span style={{ color: '#00B066' }}>'search-agent'</span>{',\n'}
{'  env: '}<span style={{ color: '#00B066' }}>'production'</span>{',\n'}
{'  budget: { daily: '}<span style={{ color: '#FDB515' }}>250</span>{' },\n'}
{'})\n\n'}
<span style={{ color: fgMuted }}>{'// ...then call it like you always have.\n'}</span>
<span style={{ color: primary, fontWeight: 600 }}>await</span>{' claude.messages.'}<span style={{ color: yellow }}>create</span>{'({ ... })'}
        </pre>
        {/* mini live row */}
        <div style={{ borderTop: `1px solid ${border}`, padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14, fontFamily: 'var(--font-mono)', fontSize: 12 }}>
          <span style={{ width: 8, height: 8, borderRadius: 99, background: '#00B066', boxShadow: '0 0 0 3px rgba(0,176,102,0.2)' }}/>
          <span style={{ color: fgMuted }}>LIVE</span>
          <span style={{ color: fg }}>claude-opus-4</span>
          <span style={{ color: fgMuted }}>·</span>
          <span style={{ color: fg }}>2,814 tok in / 932 out</span>
          <span style={{ flex: 1 }}/>
          <span style={{ fontWeight: 700, color: primary }}>$0.0847</span>
        </div>
      </div>

      {/* Floating stat card */}
      <div style={{ position: 'absolute', right: -16, bottom: -28, background: fg === '#000' ? '#191919' : '#F5F5F0', color: fg === '#000' ? '#fff' : '#000', borderRadius: 18, padding: '16px 20px', boxShadow: '0 20px 40px -10px rgba(0,0,0,0.25)', display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: yellow, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000' }}>
          <Icon name="flame" size={20}/>
        </div>
        <div>
          <div style={{ fontSize: 11, opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>Budget alert</div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>search-agent · 84% of $250</div>
        </div>
      </div>
    </div>
  );
}

function DashboardPreview({ bg2, fg, fgMuted, border, borderSoft, primary, yellow, dark }) {
  const spendData = [28, 34, 31, 42, 38, 45, 52, 48, 56, 62, 58, 71, 68, 74];
  const inputData = [120, 145, 132, 180, 165, 190];
  const outputData = [48, 52, 44, 62, 58, 70];
  return (
    <div style={{ background: bg2, borderRadius: 28, border: `1px solid ${border}`, padding: 24, boxShadow: '0 40px 100px -40px rgba(0,0,0,0.25), 0 16px 30px -12px rgba(0,0,0,0.08)' }}>
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, paddingBottom: 20, borderBottom: `1px solid ${borderSoft}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: primary, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="folder" size={15}/></div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, letterSpacing: '-0.01em' }}>search-agent · production</div>
            <div style={{ fontSize: 12, color: fgMuted }}>Last 14 days · 3 models · 184K requests</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, fontSize: 12, alignItems: 'center', color: fgMuted }}>
          {['24h', '7d', '14d', '30d', 'Custom'].map((t, i) => (
            <span key={t} style={{ padding: '6px 12px', borderRadius: 99, background: i === 2 ? primary : 'transparent', color: i === 2 ? '#fff' : fgMuted, cursor: 'pointer', fontWeight: i === 2 ? 600 : 400 }}>{t}</span>
          ))}
        </div>
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <Kpi label="Total spend" value="$2,847.12" delta="+14.2%" positive={false} fgMuted={fgMuted} borderSoft={borderSoft}/>
        <Kpi label="Input tokens" value="42.1M" delta="+8.1%" positive={true} fgMuted={fgMuted} borderSoft={borderSoft}/>
        <Kpi label="Output tokens" value="9.8M" delta="+22.4%" positive={false} fgMuted={fgMuted} borderSoft={borderSoft}/>
        <Kpi label="Avg $ / request" value="$0.015" delta="-3.2%" positive={true} fgMuted={fgMuted} borderSoft={borderSoft}/>
      </div>

      {/* Chart */}
      <div style={{ border: `1px solid ${borderSoft}`, borderRadius: 16, padding: 20, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: fg }}>Spend over time</div>
            <div style={{ fontSize: 11, color: fgMuted }}>Stacked by provider · USD</div>
          </div>
          <div style={{ display: 'flex', gap: 14, fontSize: 11, color: fgMuted, alignItems: 'center' }}>
            <Legend color={primary} label="Claude"/>
            <Legend color={yellow} label="GPT-4o"/>
            <Legend color="#00B066" label="Gemini"/>
          </div>
        </div>
        <AreaChart data={spendData} width={1160} height={140} stroke={primary} fill={dark ? 'rgba(23,73,159,0.25)' : 'rgba(23,73,159,0.12)'}/>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 16 }}>
        <TopPromptsTable fg={fg} fgMuted={fgMuted} borderSoft={borderSoft} primary={primary}/>
        <div style={{ border: `1px solid ${borderSoft}`, borderRadius: 16, padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Input vs output</div>
          <div style={{ fontSize: 11, color: fgMuted, marginBottom: 16 }}>Last 6 hours · tokens (millions)</div>
          <StackedArea input={inputData} output={outputData} width={460} height={130} colorIn={primary} colorOut={yellow}/>
          <div style={{ display: 'flex', gap: 20, marginTop: 16, fontSize: 12 }}>
            <Legend color={primary} label="Input · 42.1M"/>
            <Legend color={yellow} label="Output · 9.8M"/>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, value, delta, positive, fgMuted, borderSoft }) {
  return (
    <div style={{ border: `1px solid ${borderSoft}`, borderRadius: 14, padding: 16 }}>
      <div style={{ fontSize: 11, color: fgMuted, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 24, letterSpacing: '-0.02em', margin: '8px 0 6px' }}>{value}</div>
      <div style={{ fontSize: 12, color: positive ? '#00B066' : '#FF4848', display: 'flex', alignItems: 'center', gap: 4 }}>
        <Icon name={positive ? 'arrow-down' : 'arrow-up'} size={12}/>
        {delta} vs prev
      </div>
    </div>
  );
}

function Legend({ color, label }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span style={{ width: 8, height: 8, borderRadius: 99, background: color, display: 'inline-block' }}/>
      {label}
    </span>
  );
}

function TopPromptsTable({ fg, fgMuted, borderSoft, primary }) {
  const rows = [
    { t: 'search/synthesize_answer', m: 'claude-opus-4', c: '18,420', cost: '$412.80' },
    { t: 'search/rerank_documents', m: 'gpt-4o-mini', c: '142,118', cost: '$284.24' },
    { t: 'support/classify_intent', m: 'gemini-1.5-flash', c: '98,202', cost: '$196.40' },
    { t: 'search/query_rewrite', m: 'claude-haiku', c: '71,008', cost: '$142.01' },
    { t: 'onboard/generate_brief', m: 'claude-opus-4', c: '1,248', cost: '$124.78' },
  ];
  return (
    <div style={{ border: `1px solid ${borderSoft}`, borderRadius: 16, padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>Top spend by prompt</div>
          <div style={{ fontSize: 11, color: fgMuted }}>Ranked by total cost · 14d</div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr 0.8fr 0.8fr', gap: 12, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: fgMuted, fontWeight: 600, padding: '0 0 10px', borderBottom: `1px solid ${borderSoft}` }}>
        <span>Prompt</span><span>Model</span><span style={{ textAlign: 'right' }}>Calls</span><span style={{ textAlign: 'right' }}>Cost</span>
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr 0.8fr 0.8fr', gap: 12, padding: '12px 0', borderBottom: i < rows.length - 1 ? `1px solid ${borderSoft}` : 'none', fontSize: 13, alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: fg }}>{r.t}</span>
          <span style={{ fontSize: 12, color: fgMuted }}>{r.m}</span>
          <span style={{ textAlign: 'right', color: fgMuted, fontVariantNumeric: 'tabular-nums' }}>{r.c}</span>
          <span style={{ textAlign: 'right', fontWeight: 600, color: primary, fontVariantNumeric: 'tabular-nums' }}>{r.cost}</span>
        </div>
      ))}
    </div>
  );
}

// Style helpers
function btn(bg, fg) {
  return { border: 0, background: bg, color: fg, borderRadius: 9999, padding: '11px 20px', fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 600, cursor: 'pointer', boxShadow: 'var(--shadow-btn-primary)', display: 'inline-flex', alignItems: 'center', gap: 8 };
}
function btnGhost(fg, border) {
  return { border: `1px solid ${border}`, background: 'transparent', color: fg, borderRadius: 9999, padding: '11px 18px', fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8 };
}
function eyebrow(color) {
  return { display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', fontSize: 12, color };
}

Object.assign(window, { LandingA });
