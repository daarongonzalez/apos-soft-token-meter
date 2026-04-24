import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { userCanAccessProject } from "@/lib/project-access";
import { refreshDeliverableOutputFields, getDeliverableMetrics } from "@/lib/deliverable-metrics";
import { z } from "zod";

async function loadDeliverable(deliverableId: string) {
  return prisma.deliverable.findUnique({
    where: { id: deliverableId },
    select: { id: true, projectId: true, title: true, createdAt: true },
  });
}

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ deliverableId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { deliverableId } = await ctx.params;
  const d = await loadDeliverable(deliverableId);
  if (!d) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const allowed = await userCanAccessProject(session.user.id, d.projectId);
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const metrics = await getDeliverableMetrics(deliverableId);
  return NextResponse.json({ deliverable: metrics });
}

const patchSchema = z.object({
  title: z.string().min(1).max(256).optional(),
  outputText: z.string().max(500_000).nullable().optional(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ deliverableId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { deliverableId } = await ctx.params;
  const d = await loadDeliverable(deliverableId);
  if (!d) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const allowed = await userCanAccessProject(session.user.id, d.projectId);
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: z.infer<typeof patchSchema>;
  try {
    body = patchSchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  if (body.title != null) {
    await prisma.deliverable.update({
      where: { id: deliverableId },
      data: { title: body.title },
    });
  }
  if (body.outputText !== undefined) {
    await refreshDeliverableOutputFields(deliverableId, body.outputText);
  }

  const metrics = await getDeliverableMetrics(deliverableId);
  return NextResponse.json({ deliverable: metrics });
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ deliverableId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { deliverableId } = await ctx.params;
  const d = await loadDeliverable(deliverableId);
  if (!d) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const allowed = await userCanAccessProject(session.user.id, d.projectId);
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await prisma.deliverable.delete({ where: { id: deliverableId } });
  return NextResponse.json({ ok: true });
}
