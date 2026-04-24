import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { userCanAccessProject } from "@/lib/project-access";
import { decimalToNumber } from "@/lib/json";

export async function GET(
  req: Request,
  ctx: { params: Promise<{ projectId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { projectId } = await ctx.params;
  const allowed = await userCanAccessProject(session.user.id, projectId);
  if (!allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const url = new URL(req.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const fromDate = from ? new Date(from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const toDate = to ? new Date(to) : new Date();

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
      occurredAt: true,
    },
  });

  let totalInput = 0;
  let totalOutput = 0;
  let totalCost = 0;
  let pricedEvents = 0;
  const byModel = new Map<
    string,
    { provider: string; model: string; inputTokens: number; outputTokens: number; costUsd: number; events: number }
  >();
  // byDay: "YYYY-MM-DD" -> model -> cost
  const byDay = new Map<string, Map<string, number>>();

  for (const e of events) {
    totalInput += e.inputTokens;
    totalOutput += e.outputTokens;
    const cost = decimalToNumber(e.computedCostUsd);
    if (cost != null) {
      totalCost += cost;
      pricedEvents += 1;
    }

    const key = `${e.provider}::${e.model}`;
    const cur = byModel.get(key) ?? {
      provider: e.provider,
      model: e.model,
      inputTokens: 0,
      outputTokens: 0,
      costUsd: 0,
      events: 0,
    };
    cur.inputTokens += e.inputTokens;
    cur.outputTokens += e.outputTokens;
    if (cost != null) cur.costUsd += cost;
    cur.events += 1;
    byModel.set(key, cur);

    // Day-level bucketing for chart
    const day = e.occurredAt.toISOString().slice(0, 10);
    if (!byDay.has(day)) byDay.set(day, new Map());
    const dayMap = byDay.get(day)!;
    dayMap.set(e.model, (dayMap.get(e.model) ?? 0) + (cost ?? 0));
  }

  const topModels = [...byModel.values()]
    .sort((a, b) => b.costUsd - a.costUsd)
    .slice(0, 10);

  // Serialize byDay into an array sorted by date
  const dailyCosts = [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, modelMap]) => ({
      date,
      byModel: Object.fromEntries(modelMap),
    }));

  return NextResponse.json({
    projectId,
    range: { from: fromDate.toISOString(), to: toDate.toISOString() },
    totals: {
      events: events.length,
      inputTokens: totalInput,
      outputTokens: totalOutput,
      totalTokens: totalInput + totalOutput,
      costUsd: totalCost,
      pricedEvents,
      pricingMissingEvents: events.filter((e) => e.pricingMissing).length,
    },
    topModels,
    dailyCosts,
  });
}
