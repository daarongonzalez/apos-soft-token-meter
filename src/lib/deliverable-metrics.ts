import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { decimalToNumber } from "@/lib/json";

export async function refreshDeliverableOutputFields(
  deliverableId: string,
  outputText: string | null,
) {
  if (outputText == null || outputText.length === 0) {
    await prisma.deliverable.update({
      where: { id: deliverableId },
      data: { outputText: null, outputCharCount: 0, outputSha256: null },
    });
    return;
  }
  const outputSha256 = crypto
    .createHash("sha256")
    .update(outputText, "utf8")
    .digest("hex");
  await prisma.deliverable.update({
    where: { id: deliverableId },
    data: {
      outputText,
      outputCharCount: [...outputText].length,
      outputSha256,
    },
  });
}

export async function getDeliverableMetrics(deliverableId: string) {
  const d = await prisma.deliverable.findUnique({
    where: { id: deliverableId },
    include: {
      links: {
        include: {
          usageEvent: {
            select: {
              inputTokens: true,
              outputTokens: true,
              computedCostUsd: true,
            },
          },
        },
      },
    },
  });
  if (!d) return null;

  let linkedCostUsd = 0;
  let linkedInputTokens = 0;
  let linkedOutputTokens = 0;
  for (const l of d.links) {
    linkedInputTokens += l.usageEvent.inputTokens;
    linkedOutputTokens += l.usageEvent.outputTokens;
    const c = decimalToNumber(l.usageEvent.computedCostUsd);
    if (c != null) linkedCostUsd += c;
  }

  const outputChars = d.outputCharCount;
  const usdPer1kOutputChars =
    outputChars > 0 && linkedCostUsd > 0
      ? (linkedCostUsd / outputChars) * 1000
      : null;

  return {
    deliverableId,
    title: d.title,
    outputCharCount: outputChars,
    outputSha256: d.outputSha256,
    linkedEvents: d.links.length,
    linkedInputTokens,
    linkedOutputTokens,
    linkedCostUsd,
    usdPer1kOutputChars,
  };
}
