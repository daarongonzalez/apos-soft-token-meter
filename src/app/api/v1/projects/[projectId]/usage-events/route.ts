import { NextResponse } from "next/server";
import { UsageEventSource } from "@prisma/client";
import { auth } from "@/auth";
import { userCanAccessProject } from "@/lib/project-access";
import { ingestUsageEvents, usageEventsBodySchema } from "@/lib/ingest-usage-events";

/**
 * Session-authenticated batch ingest (same body as POST /api/v1/usage-events).
 * For CSV import from the dashboard when no project API key is provided.
 */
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
  if (!allowed) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  let parsed: ReturnType<typeof usageEventsBodySchema.parse>;
  try {
    const json = await req.json();
    parsed = usageEventsBodySchema.parse(json);
  } catch {
    return NextResponse.json({ error: "Invalid JSON or schema" }, { status: 400 });
  }

  const results = await ingestUsageEvents(
    projectId,
    UsageEventSource.csv_import,
    parsed.events,
  );

  const okCount = results.filter((r) => r.ok).length;
  const status = okCount === results.length ? 200 : 207;
  return NextResponse.json({ results }, { status });
}
