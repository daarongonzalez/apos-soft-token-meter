import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";

export async function authenticateIngestKey(
  authorizationHeader: string | null,
): Promise<{ projectId: string; apiKeyId: string } | null> {
  if (!authorizationHeader?.startsWith("Bearer ")) return null;
  const token = authorizationHeader.slice("Bearer ".length).trim();
  if (!token) return null;
  const keyHash = crypto.createHash("sha256").update(token).digest("hex");
  const key = await prisma.projectApiKey.findFirst({
    where: { keyHash, revokedAt: null },
  });
  if (!key) return null;
  return { projectId: key.projectId, apiKeyId: key.id };
}
