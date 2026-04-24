import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { userCanAccessOrganization } from "@/lib/project-access";
import { decimalToNumber } from "@/lib/json";

export async function GET(
  req: Request,
  ctx: { params: Promise<{ organizationId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { organizationId } = await ctx.params;
  const allowed = await userCanAccessOrganization(session.user.id, organizationId);
  if (!allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const url = new URL(req.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const fromDate = from ? new Date(from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const toDate = to ? new Date(to) : new Date();

  const projects = await prisma.project.findMany({
    where: { organizationId },
    select: { id: true, name: true, slug: true },
  });
  const projectIds = projects.map((p) => p.id);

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

  let totalInput = 0;
  let totalOutput = 0;
  let totalCost = 0;
  const byProject = new Map<
    string,
    { projectId: string; inputTokens: number; outputTokens: number; costUsd: number; events: number }
  >();
  const byModel = new Map<
    string,
    { provider: string; model: string; inputTokens: number; outputTokens: number; costUsd: number; events: number }
  >();

  for (const e of events) {
    totalInput += e.inputTokens;
    totalOutput += e.outputTokens;
    const cost = decimalToNumber(e.computedCostUsd) ?? 0;
    totalCost += cost;

    const pcur = byProject.get(e.projectId) ?? {
      projectId: e.projectId,
      inputTokens: 0,
      outputTokens: 0,
      costUsd: 0,
      events: 0,
    };
    pcur.inputTokens += e.inputTokens;
    pcur.outputTokens += e.outputTokens;
    pcur.costUsd += cost;
    pcur.events += 1;
    byProject.set(e.projectId, pcur);

    const mkey = `${e.provider}::${e.model}`;
    const mcur = byModel.get(mkey) ?? {
      provider: e.provider,
      model: e.model,
      inputTokens: 0,
      outputTokens: 0,
      costUsd: 0,
      events: 0,
    };
    mcur.inputTokens += e.inputTokens;
    mcur.outputTokens += e.outputTokens;
    mcur.costUsd += cost;
    mcur.events += 1;
    byModel.set(mkey, mcur);
  }

  const projectRollup = projects.map((p) => {
    const agg = byProject.get(p.id);
    return {
      projectId: p.id,
      name: p.name,
      slug: p.slug,
      events: agg?.events ?? 0,
      inputTokens: agg?.inputTokens ?? 0,
      outputTokens: agg?.outputTokens ?? 0,
      costUsd: agg?.costUsd ?? 0,
    };
  });

  const topModels = [...byModel.values()]
    .sort((a, b) => b.costUsd - a.costUsd)
    .slice(0, 10);

  return NextResponse.json({
    organizationId,
    range: { from: fromDate.toISOString(), to: toDate.toISOString() },
    totals: {
      events: events.length,
      inputTokens: totalInput,
      outputTokens: totalOutput,
      totalTokens: totalInput + totalOutput,
      costUsd: totalCost,
      pricingMissingEvents: events.filter((e) => e.pricingMissing).length,
    },
    projects: projectRollup,
    topModels,
  });
}
