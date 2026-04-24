import type { Prisma } from "@prisma/client";
import { UsageEventSource } from "@prisma/client";
import { Decimal } from "@prisma/client/runtime/library";
import { z } from "zod";
import { computeCostUsd, resolvePricing, type ResolvedPricing } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";

const eventSchema = z.object({
  occurredAt: z.string().datetime(),
  provider: z.string().min(1).max(64),
  model: z.string().min(1).max(128),
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  totalTokens: z.number().int().nonnegative().optional(),
  /** Optional total USD from the client (e.g. CSV cost column) when token-based pricing is unavailable. */
  reportedCostUsd: z.number().nonnegative().optional(),
  externalRequestId: z.string().min(1).max(256).optional(),
  runId: z.string().min(1).max(256).optional(),
  metadata: z.record(z.unknown()).optional(),
});

function resolveComputedCostUsd(
  rates: ResolvedPricing | null,
  inputTokens: number,
  outputTokens: number,
  reportedUsd: number | undefined,
): Decimal | null {
  const reported =
    reportedUsd != null && Number.isFinite(reportedUsd)
      ? new Decimal(reportedUsd)
      : null;
  const tokenCost = rates ? computeCostUsd(inputTokens, outputTokens, rates) : null;

  if (reported != null && (!rates || (inputTokens === 0 && outputTokens === 0))) {
    return reported;
  }
  if (tokenCost != null) {
    return tokenCost;
  }
  if (reported != null) {
    return reported;
  }
  return null;
}

export const usageEventsBodySchema = z.object({
  events: z.array(eventSchema).min(1).max(500),
});

export type UsageEventsBody = z.infer<typeof usageEventsBodySchema>;

export type IngestResult = {
  index: number;
  ok: boolean;
  id?: string;
  error?: string;
  duplicate?: boolean;
};

/**
 * Create usage events for a project. Used by Bearer-key ingest and session-based CSV import.
 */
export async function ingestUsageEvents(
  projectId: string,
  source: UsageEventSource,
  events: UsageEventsBody["events"],
): Promise<IngestResult[]> {
  const results: IngestResult[] = [];

  for (let i = 0; i < events.length; i++) {
    const row = events[i];
    const occurredAt = new Date(row.occurredAt);
    try {
      const rates = await resolvePricing(row.provider, row.model, occurredAt);
      const pricingMissing = !rates;
      const inputRate = rates?.inputUsdPer1M ?? null;
      const outputRate = rates?.outputUsdPer1M ?? null;
      const computedCost = resolveComputedCostUsd(
        rates,
        row.inputTokens,
        row.outputTokens,
        row.reportedCostUsd,
      );

      const created = await prisma.usageEvent.create({
        data: {
          projectId,
          occurredAt,
          provider: row.provider,
          model: row.model,
          inputTokens: row.inputTokens,
          outputTokens: row.outputTokens,
          totalTokens: row.totalTokens ?? null,
          externalRequestId: row.externalRequestId ?? null,
          runId: row.runId ?? null,
          source,
          inputRateUsdPer1M: inputRate,
          outputRateUsdPer1M: outputRate,
          computedCostUsd: computedCost,
          pricingMissing: pricingMissing && computedCost == null,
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
            projectId,
            source,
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

  return results;
}
