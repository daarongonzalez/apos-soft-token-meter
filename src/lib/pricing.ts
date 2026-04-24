import type { Prisma } from "@prisma/client";
import { Decimal } from "@prisma/client/runtime/library";
import { prisma } from "@/lib/prisma";

export type ResolvedPricing = {
  inputUsdPer1M: Prisma.Decimal;
  outputUsdPer1M: Prisma.Decimal;
};

export async function resolvePricing(
  provider: string,
  model: string,
  occurredAt: Date,
): Promise<ResolvedPricing | null> {
  const row = await prisma.pricingModel.findFirst({
    where: {
      provider,
      model,
      effectiveFrom: { lte: occurredAt },
      OR: [{ effectiveTo: null }, { effectiveTo: { gte: occurredAt } }],
    },
    orderBy: { effectiveFrom: "desc" },
  });
  if (!row) return null;
  return { inputUsdPer1M: row.inputUsdPer1M, outputUsdPer1M: row.outputUsdPer1M };
}

/** Cost in USD from token counts and per-1M rates */
export function computeCostUsd(
  inputTokens: number,
  outputTokens: number,
  rates: ResolvedPricing,
): Decimal {
  const inCost = new Decimal(rates.inputUsdPer1M.toString())
    .mul(inputTokens)
    .div(1_000_000);
  const outCost = new Decimal(rates.outputUsdPer1M.toString())
    .mul(outputTokens)
    .div(1_000_000);
  return inCost.plus(outCost);
}
