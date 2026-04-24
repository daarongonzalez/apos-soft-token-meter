import { auth } from "@/auth";
import {
  formatOutputTokens,
  LandingBPreviewHero,
} from "@/components/dashboard/landing-b-preview-hero";
import { decimalToNumber } from "@/lib/json";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { redirect } from "next/navigation";

function formatEventCount(n: number) {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(n);
}

export default async function DashboardHomePage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const memberships = await prisma.organizationMember.findMany({
    where: { userId: session.user.id },
    include: {
      organization: {
        include: {
          projects: { select: { id: true, name: true, slug: true } },
        },
      },
    },
  });

  const fromDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const toDate = new Date();
  const allProjectIds = memberships.flatMap((m) => m.organization.projects.map((p) => p.id));

  if (allProjectIds.length === 1) {
    redirect(`/dashboard/project/${allProjectIds[0]}`);
  }

  const events =
    allProjectIds.length === 0
      ? []
      : await prisma.usageEvent.findMany({
          where: {
            projectId: { in: allProjectIds },
            occurredAt: { gte: fromDate, lte: toDate },
          },
          select: {
            projectId: true,
            computedCostUsd: true,
            outputTokens: true,
            model: true,
            provider: true,
          },
        });

  const byProject = new Map<string, { cost: number; events: number }>();
  const byModelCost = new Map<string, { provider: string; model: string; cost: number }>();
  let totalInferred = 0;
  let totalOutput = 0;
  for (const e of events) {
    const c = decimalToNumber(e.computedCostUsd) ?? 0;
    totalInferred += c;
    totalOutput += e.outputTokens;
    const p = byProject.get(e.projectId) ?? { cost: 0, events: 0 };
    p.cost += c;
    p.events += 1;
    byProject.set(e.projectId, p);
    const mk = `${e.provider}::${e.model}`;
    const m = byModelCost.get(mk) ?? { provider: e.provider, model: e.model, cost: 0 };
    m.cost += c;
    byModelCost.set(mk, m);
  }

  const topModel = [...byModelCost.values()].sort((a, b) => b.cost - a.cost)[0];
  const previewLine =
    topModel && events.length > 0
      ? `${topModel.model} · last 30d`
      : "No events yet · last 30d";
  const footLine = `$${totalInferred.toFixed(2)} inferred · ${formatOutputTokens(totalOutput)} output tokens`;
  const barPercent = events.length > 0 ? 62 : 0;

  const multipleOrgs = memberships.length > 1;

  return (
    <div className="space-y-12">
      {memberships.length > 0 && (
        <LandingBPreviewHero
          previewLine={previewLine}
          footLine={footLine}
          barPercent={barPercent}
        />
      )}
      {multipleOrgs && (
        <h1 className="font-display text-3xl font-bold tracking-tight">Your organizations</h1>
      )}
      {memberships.map((m) => (
        <section key={m.organizationId} className="space-y-3">
          <div>
            {multipleOrgs ? (
              <h2 className="font-display text-2xl font-bold tracking-tight">{m.organization.name}</h2>
            ) : (
              <>
                <h1 className="font-display text-[26px] font-bold leading-tight tracking-tight">
                  Organization overview
                </h1>
                <p className="mt-1 text-base font-semibold text-[var(--fg)]">{m.organization.name}</p>
              </>
            )}
            <p className="mt-2 text-sm text-[var(--fg-muted)]">
              All projects · rolled up token and cost totals · last 30 days
            </p>
            <Link
              href={`/dashboard/organization/${m.organization.slug}`}
              className="mt-1 inline-block text-sm font-semibold text-[var(--primary)] hover:underline"
            >
              View models & org summary
            </Link>
          </div>

          <ul className="mt-6 grid list-none gap-3 p-0">
            {m.organization.projects.map((p) => {
              const agg = byProject.get(p.id);
              const cost = agg?.cost ?? 0;
              const eventCount = agg?.events ?? 0;
              return (
                <li key={p.id}>
                  <Link
                    href={`/dashboard/project/${p.id}`}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-white px-[18px] py-4 shadow-[var(--shadow-sm)] transition hover:border-[var(--primary)]/40"
                  >
                    <span className="font-semibold text-[var(--fg)]">{p.name}</span>
                    <span className="shrink-0 text-[13px] font-semibold text-[var(--primary)]">
                      ${cost.toFixed(2)} · {formatEventCount(eventCount)} events
                    </span>
                  </Link>
                </li>
              );
            })}
            {m.organization.projects.length === 0 && (
              <li className="text-sm text-[var(--fg-subtle)]">No projects in this organization yet.</li>
            )}
          </ul>
        </section>
      ))}

      {memberships.length === 0 && (
        <p className="text-[var(--fg-muted)]">You are not a member of any organization yet.</p>
      )}
    </div>
  );
}
