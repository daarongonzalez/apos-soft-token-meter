import { auth } from "@/auth";
import {
  formatOutputTokens,
  LandingBPreviewHero,
} from "@/components/dashboard/landing-b-preview-hero";
import { prisma } from "@/lib/prisma";
import { userCanAccessProject } from "@/lib/project-access";
import { decimalToNumber } from "@/lib/json";
import { getDeliverableMetrics } from "@/lib/deliverable-metrics";
import { ProjectPageClient } from "@/components/dashboard/ProjectPageClient";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ projectId: string }> };

export default async function ProjectDashboardPage({ params }: Props) {
  const session = await auth();
  if (!session?.user?.id) return null;
  const { projectId } = await params;

  const allowed = await userCanAccessProject(session.user.id, projectId);
  if (!allowed) notFound();

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { organization: true },
  });
  if (!project) notFound();

  const fromDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const toDate = new Date();

  const events = await prisma.usageEvent.findMany({
    where: {
      projectId,
      occurredAt: { gte: fromDate, lte: toDate },
    },
    select: {
      inputTokens: true,
      outputTokens: true,
      computedCostUsd: true,
      model: true,
      provider: true,
      pricingMissing: true,
    },
  });

  let totalCost = 0;
  let priced = 0;
  const byModel = new Map<
    string,
    { provider: string; model: string; cost: number; events: number; in: number; out: number }
  >();
  for (const e of events) {
    const c = decimalToNumber(e.computedCostUsd);
    if (c != null) {
      totalCost += c;
      priced += 1;
    }
    const key = `${e.provider}::${e.model}`;
    const cur = byModel.get(key) ?? {
      provider: e.provider,
      model: e.model,
      cost: 0,
      events: 0,
      in: 0,
      out: 0,
    };
    if (c != null) cur.cost += c;
    cur.events += 1;
    cur.in += e.inputTokens;
    cur.out += e.outputTokens;
    byModel.set(key, cur);
  }
  const topModels = [...byModel.values()].sort((a, b) => b.cost - a.cost).slice(0, 8);

  const deliverables = await prisma.deliverable.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
  });
  const deliverableRows = (
    await Promise.all(deliverables.map((d) => getDeliverableMetrics(d.id)))
  ).filter((m): m is NonNullable<typeof m> => m != null);

  const top = topModels[0];
  const totalOutputTokens = events.reduce((s, e) => s + e.outputTokens, 0);
  const previewLine =
    top && events.length > 0 ? `${top.model} · last 30d` : "No events yet · last 30d";
  const liveFootLine = `$${totalCost.toFixed(2)} inferred · ${formatOutputTokens(totalOutputTokens)} output tokens`;
  const barPercent = events.length > 0 ? 62 : 0;

  return (
    <div className="space-y-10">
      <ProjectPageClient projectId={projectId} />
      <LandingBPreviewHero
        eyebrow={
          <div className="mb-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link
              href="/dashboard"
              className="text-sm font-medium text-white/80 hover:text-white"
            >
              All projects
            </Link>
            <span className="text-white/50">/</span>
            <Link
              href={`/dashboard/organization/${project.organization.slug}`}
              className="text-sm font-medium text-white/80 hover:text-white"
            >
              {project.organization.name}
            </Link>
          </div>
        }
        previewLine={previewLine}
        footLine={liveFootLine}
        barPercent={barPercent}
        compact
      />
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">{project.name}</h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Project <code className="text-xs">{project.slug}</code> · Last 30 days · {events.length}{" "}
          events · ${totalCost.toFixed(4)} spend ({priced} priced)
        </p>
      </div>

      <section className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-sm)]">
        <h2 className="font-display text-lg font-semibold">Ingest usage</h2>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Send a <code className="text-xs">POST /api/v1/usage-events</code> request with header{" "}
          <code className="text-xs">Authorization: Bearer &lt;project_api_key&gt;</code>. Create a
          key via seed or future admin UI. Example body:
        </p>
        <pre className="mt-4 overflow-x-auto rounded-[var(--radius-md)] bg-[var(--neutral-darker)] p-4 text-xs text-[var(--neutral-lightest)]">
          {`{
  "events": [{
    "occurredAt": "${new Date().toISOString()}",
    "provider": "openai",
    "model": "gpt-4o-mini",
    "inputTokens": 1200,
    "outputTokens": 400,
    "externalRequestId": "req-demo-1"
  }]
}`}
        </pre>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-sm)]">
          <h2 className="font-display text-lg font-semibold">Top models</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {topModels.map((m) => (
              <li key={`${m.provider}-${m.model}`} className="flex justify-between gap-4">
                <span className="text-[var(--fg-muted)]">
                  {m.provider}/{m.model}
                </span>
                <span className="font-mono text-xs">${m.cost.toFixed(4)}</span>
              </li>
            ))}
            {topModels.length === 0 && (
              <li className="text-[var(--fg-subtle)]">No events yet for this window.</li>
            )}
          </ul>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-sm)]">
          <h2 className="font-display text-lg font-semibold">Token totals</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--fg-muted)]">Input tokens</dt>
              <dd className="font-mono">
                {events.reduce((s, e) => s + e.inputTokens, 0).toLocaleString()}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--fg-muted)]">Output tokens</dt>
              <dd className="font-mono">
                {events.reduce((s, e) => s + e.outputTokens, 0).toLocaleString()}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--fg-muted)]">Pricing missing</dt>
              <dd>{events.filter((e) => e.pricingMissing).length}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-sm)]">
        <h2 className="font-display text-lg font-semibold">Deliverables</h2>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Compare linked usage cost to final output size (USD per 1k output characters).
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--fg-subtle)]">
                <th className="py-2 pr-4 font-medium">Title</th>
                <th className="py-2 pr-4 font-medium">Linked events</th>
                <th className="py-2 pr-4 font-medium">Linked cost</th>
                <th className="py-2 pr-4 font-medium">Output chars</th>
                <th className="py-2 font-medium">USD / 1k chars</th>
              </tr>
            </thead>
            <tbody>
              {deliverableRows.map((row) => (
                <tr key={row.deliverableId} className="border-b border-[var(--border-subtle)]">
                  <td className="py-2 pr-4 font-medium">{row.title}</td>
                  <td className="py-2 pr-4">{row.linkedEvents}</td>
                  <td className="py-2 pr-4 font-mono text-xs">${row.linkedCostUsd.toFixed(4)}</td>
                  <td className="py-2 pr-4">{row.outputCharCount}</td>
                  <td className="py-2 font-mono text-xs">
                    {row.usdPer1kOutputChars != null
                      ? `$${row.usdPer1kOutputChars.toFixed(4)}`
                      : "—"}
                  </td>
                </tr>
              ))}
              {deliverableRows.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-[var(--fg-subtle)]">
                    No deliverables yet. Create via{" "}
                    <code className="text-xs">POST /api/v1/projects/{projectId}/deliverables</code>.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
