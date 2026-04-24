import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { userCanAccessProject } from "@/lib/project-access";
import { refreshDeliverableOutputFields, getDeliverableMetrics } from "@/lib/deliverable-metrics";
import { z } from "zod";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ projectId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { projectId } = await ctx.params;
  const allowed = await userCanAccessProject(session.user.id, projectId);
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const list = await prisma.deliverable.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
  });

  const withMetrics = await Promise.all(
    list.map(async (d) => ({
      id: d.id,
      title: d.title,
      createdAt: d.createdAt,
      outputCharCount: d.outputCharCount,
      metrics: await getDeliverableMetrics(d.id),
    })),
  );

  return NextResponse.json({ deliverables: withMetrics });
}

const createSchema = z.object({
  title: z.string().min(1).max(256),
  outputText: z.string().max(500_000).optional(),
});

export async function POST(
  req: Request,
  ctx: { params: Promise<{ projectId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { projectId } = await ctx.params;
  const allowed = await userCanAccessProject(session.user.id, projectId);
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: z.infer<typeof createSchema>;
  try {
    body = createSchema.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const d = await prisma.deliverable.create({
    data: {
      projectId,
      title: body.title,
      outputText: body.outputText ?? null,
      outputCharCount: 0,
    },
  });
  if (body.outputText) {
    await refreshDeliverableOutputFields(d.id, body.outputText);
  }

  const metrics = await getDeliverableMetrics(d.id);
  return NextResponse.json({ deliverable: { id: d.id, ...metrics } }, { status: 201 });
}
