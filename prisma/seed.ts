import { PrismaClient, MembershipRole } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.DEMO_USER_EMAIL ?? "demo@apostrophe.local";
  const password = process.env.DEMO_USER_PASSWORD ?? "demo-demo-demo";

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: { passwordHash, name: "Demo User" },
    create: {
      email,
      name: "Demo User",
      passwordHash,
    },
  });

  const user = await prisma.user.findUniqueOrThrow({ where: { email } });

  const org = await prisma.organization.upsert({
    where: { slug: "demo-org" },
    update: { name: "Demo Organization" },
    create: { name: "Demo Organization", slug: "demo-org" },
  });

  await prisma.organizationMember.upsert({
    where: {
      organizationId_userId: { organizationId: org.id, userId: user.id },
    },
    update: { role: MembershipRole.OWNER },
    create: {
      organizationId: org.id,
      userId: user.id,
      role: MembershipRole.OWNER,
    },
  });

  const project = await prisma.project.upsert({
    where: {
      organizationId_slug: { organizationId: org.id, slug: "default" },
    },
    update: { name: "Default Project" },
    create: {
      organizationId: org.id,
      name: "Default Project",
      slug: "default",
    },
  });

  const existingKeys = await prisma.projectApiKey.count({
    where: { projectId: project.id, revokedAt: null },
  });
  if (existingKeys === 0) {
    const rawKey = `tm_live_${crypto.randomBytes(24).toString("base64url")}`;
    const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");
    const keyPrefix = rawKey.slice(0, 14);
    await prisma.projectApiKey.create({
      data: {
        projectId: project.id,
        name: "Development",
        keyPrefix,
        keyHash,
      },
    });
    // eslint-disable-next-line no-console -- seed output
    console.log("Created ingest API key (store securely):", rawKey);
  }

  const pricing = [
    { provider: "openai", model: "gpt-4o", inputUsdPer1M: "2.50", outputUsdPer1M: "10.00" },
    { provider: "openai", model: "gpt-4o-mini", inputUsdPer1M: "0.15", outputUsdPer1M: "0.60" },
    { provider: "openai", model: "gpt-4-turbo", inputUsdPer1M: "10.00", outputUsdPer1M: "30.00" },
    { provider: "anthropic", model: "claude-3-5-sonnet-20241022", inputUsdPer1M: "3.00", outputUsdPer1M: "15.00" },
    { provider: "anthropic", model: "claude-3-5-haiku-20241022", inputUsdPer1M: "0.80", outputUsdPer1M: "4.00" },
  ];

  const effectiveFrom = new Date("2024-01-01T00:00:00.000Z");
  for (const row of pricing) {
    const exists = await prisma.pricingModel.findFirst({
      where: {
        provider: row.provider,
        model: row.model,
        effectiveFrom,
      },
    });
    if (!exists) {
      await prisma.pricingModel.create({
        data: {
          provider: row.provider,
          model: row.model,
          inputUsdPer1M: row.inputUsdPer1M,
          outputUsdPer1M: row.outputUsdPer1M,
          effectiveFrom,
        },
      });
    }
  }

  // eslint-disable-next-line no-console -- seed output
  console.log("Seed complete. Demo login:", email, "/", password);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
