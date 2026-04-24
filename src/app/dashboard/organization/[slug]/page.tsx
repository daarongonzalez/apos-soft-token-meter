import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { decimalToNumber } from "@/lib/json";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export default async function OrganizationDashboardPage({ params }: Props) {
  const session = await auth();
  if (!session?.user?.id) return null;
  const { slug } = await params;

  const org = await prisma.organization.findUnique({
    where: { slug },
    include: {
      projects: { select: { id: true, name: true, slug: true } },
      members: { where: { userId: session.user.id } },
    },
  });
  if (!org || org.members.length === 0) notFound();

  const fromDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const toDate = new Date();
  const projectIds = org.projects.map((p) => p.id);

  const events = await prisma.usageEvent.findMany({
    where: {
      projectId: { in: projectIds },
      occurredAt: { gte: fromDate, lte: toDate },
    },
    select: {
      projectId: true,
      inputTokens: true,
      outputTokens: true,
      computedCostUsd: true,
      model: true,
      provider: true,
      pricingMissing: true,
    },
  });

  let totalCost = 0;
  const byProject = new Map<string, { cost: number; events: number; in: number; out: number }>();
  const byModel = new Map<
    string,
    { provider: string; model: string; cost: number; events: number }
  >();

  for (const e of events) {
    const c = decimalToNumber(e.computedCostUsd) ?? 0;
    totalCost += c;
    const p = byProject.get(e.projectId) ?? { cost: 0, events: 0, in: 0, out: 0 };
    p.cost += c;
    p.events += 1;
    p.in += e.inputTokens;
    p.out += e.outputTokens;
    byProject.set(e.projectId, p);

    const key = `${e.provider}::${e.model}`;
    const m = byModel.get(key) ?? { provider: e.provider, model: e.model, cost: 0, events: 0 };
    m.cost += c;
    m.events += 1;
    byModel.set(key, m);
  }

  const topModels = [...byModel.values()].sort((a, b) => b.cost - a.cost).slice(0, 8);

  return (
    <div className="space-y-8">
      <div>
        <Link href="/dashboard" className="text-sm text-[var(--primary)] hover:underline">
          All organizations
        </Link>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">{org.name}</h1>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Last 30 days · {events.length} events · ${totalCost.toFixed(4)} inferred spend (priced
          events only)
        </p>
      </div>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-sm)]">
          <h2 className="font-display text-lg font-semibold">Projects</h2>
          <ul className="mt-4 space-y-3">
            {org.projects.map((p) => {
              const agg = byProject.get(p.id);
              return (
                <li key={p.id} className="flex items-center justify-between gap-4 text-sm">
                  <Link href={`/dashboard/project/${p.id}`} className="font-medium text-[var(--primary)] hover:underline">
                    {p.name}
                  </Link>
                  <span className="text-[var(--fg-subtle)]">
                    {agg?.events ?? 0} ev · ${(agg?.cost ?? 0).toFixed(2)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-6 shadow-[var(--shadow-sm)]">
          <h2 className="font-display text-lg font-semibold">Top models (by cost)</h2>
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
              <li className="text-[var(--fg-subtle)]">No usage in this window yet.</li>
            )}
          </ul>
        </div>
      </section>
    </div>
  );
}
