import { NextResponse } from "next/server";
import { UsageEventSource } from "@prisma/client";
import { authenticateIngestKey } from "@/lib/ingest-auth";
import { ingestUsageEvents, usageEventsBodySchema } from "@/lib/ingest-usage-events";

export async function POST(req: Request) {
  const authz = await authenticateIngestKey(req.headers.get("authorization"));
  if (!authz) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let parsed: ReturnType<typeof usageEventsBodySchema.parse>;
  try {
    const json = await req.json();
    parsed = usageEventsBodySchema.parse(json);
  } catch {
    return NextResponse.json({ error: "Invalid JSON or schema" }, { status: 400 });
  }

  const results = await ingestUsageEvents(
    authz.projectId,
    UsageEventSource.client_rest,
    parsed.events,
  );

  const okCount = results.filter((r) => r.ok).length;
  const status = okCount === results.length ? 200 : 207;
  return NextResponse.json({ results }, { status });
}
