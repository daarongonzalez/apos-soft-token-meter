import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { userCanAccessProject } from "@/lib/project-access";
import { getDeliverableMetrics } from "@/lib/deliverable-metrics";
import { z } from "zod";

const bodySchema = z
  .object({
    usageEventIds: z.array(z.string().min(1)).optional(),
    runId: z.string().min(1).optional(),
  })
  .refine((b) => Boolean((b.usageEventIds && b.usageEventIds.length > 0) || b.runId), {
    message: "Provide usageEventIds or runId",
  });

export async function POST(
  req: Request,
  ctx: { params: Promise<{ deliverableId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { deliverableId } = await ctx.params;

  const deliverable = await prisma.deliverable.findUnique({
    where: { id: deliverableId },
    select: { id: true, projectId: true },
  });
  if (!deliverable) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const allowed = await userCanAccessProject(session.user.id, deliverable.projectId);
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  let eventIds: string[] = [];
  if (body.usageEventIds?.length) {
    eventIds = body.usageEventIds;
  } else if (body.runId) {
    const rows = await prisma.usageEvent.findMany({
      where: { projectId: deliverable.projectId, runId: body.runId },
      select: { id: true },
    });
    eventIds = rows.map((r) => r.id);
  }

  if (eventIds.length === 0) {
    return NextResponse.json({ linked: 0, metrics: await getDeliverableMetrics(deliverableId) });
  }

  const events = await prisma.usageEvent.findMany({
    where: { id: { in: eventIds }, projectId: deliverable.projectId },
    select: { id: true },
  });
  const validIds = new Set(events.map((e) => e.id));

  const data = [...validIds].map((usageEventId) => ({
    deliverableId,
    usageEventId,
  }));

  await prisma.deliverableUsageLink.createMany({
    data,
    skipDuplicates: true,
  });

  const metrics = await getDeliverableMetrics(deliverableId);
  return NextResponse.json({
    linked: validIds.size,
    skipped: eventIds.length - validIds.size,
    metrics,
  });
}
