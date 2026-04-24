import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { UsageEventSource } from "@prisma/client";
import { z } from "zod";
import { authenticateIngestKey } from "@/lib/ingest-auth";
import { computeCostUsd, resolvePricing } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";

const eventSchema = z.object({
  occurredAt: z.string().datetime(),
  provider: z.string().min(1).max(64),
  model: z.string().min(1).max(128),
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  totalTokens: z.number().int().nonnegative().optional(),
  externalRequestId: z.string().min(1).max(256).optional(),
  runId: z.string().min(1).max(256).optional(),
  metadata: z.record(z.unknown()).optional(),
});

const bodySchema = z.object({
  events: z.array(eventSchema).min(1).max(500),
});

export async function POST(req: Request) {
  const authz = await authenticateIngestKey(req.headers.get("authorization"));
  if (!authz) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let parsed: z.infer<typeof bodySchema>;
  try {
    const json = await req.json();
    parsed = bodySchema.parse(json);
  } catch {
    return NextResponse.json({ error: "Invalid JSON or schema" }, { status: 400 });
  }

  const results: Array<{
    index: number;
    ok: boolean;
    id?: string;
    error?: string;
    duplicate?: boolean;
  }> = [];

  for (let i = 0; i < parsed.events.length; i++) {
    const row = parsed.events[i];
    const occurredAt = new Date(row.occurredAt);
    try {
      const rates = await resolvePricing(row.provider, row.model, occurredAt);
      const pricingMissing = !rates;
      const inputRate = rates?.inputUsdPer1M ?? null;
      const outputRate = rates?.outputUsdPer1M ?? null;
      const computedCost = rates
        ? computeCostUsd(row.inputTokens, row.outputTokens, rates)
        : null;

      const created = await prisma.usageEvent.create({
        data: {
          projectId: authz.projectId,
          occurredAt,
          provider: row.provider,
          model: row.model,
          inputTokens: row.inputTokens,
          outputTokens: row.outputTokens,
          totalTokens: row.totalTokens ?? null,
          externalRequestId: row.externalRequestId ?? null,
          runId: row.runId ?? null,
          source: UsageEventSource.client_rest,
          inputRateUsdPer1M: inputRate,
          outputRateUsdPer1M: outputRate,
          computedCostUsd: computedCost,
          pricingMissing,
          metadata:
            row.metadata !== undefined
              ? (row.metadata as Prisma.InputJsonValue)
              : undefined,
        },
      });
      results.push({ index: i, ok: true, id: created.id });
    } catch (e: unknown) {
      const code =
        typeof e === "object" && e && "code" in e
          ? (e as { code?: string }).code
          : undefined;
      if (code === "P2002" && row.externalRequestId) {
        const existing = await prisma.usageEvent.findFirst({
          where: {
            projectId: authz.projectId,
            source: UsageEventSource.client_rest,
            externalRequestId: row.externalRequestId,
          },
        });
        if (existing) {
          results.push({
            index: i,
            ok: true,
            id: existing.id,
            duplicate: true,
          });
          continue;
        }
      }
      const message = e instanceof Error ? e.message : "Unknown error";
      results.push({ index: i, ok: false, error: message });
    }
  }

  const okCount = results.filter((r) => r.ok).length;
  const status = okCount === results.length ? 200 : 207;
  return NextResponse.json({ results }, { status });
}
