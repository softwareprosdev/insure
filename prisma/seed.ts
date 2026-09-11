import { PrismaClient } from "../src/generated/prisma";
import { hash } from "@node-rs/argon2";

const prisma = new PrismaClient();

// algorithm: 1 = Algorithm.Argon2i (see src/lib/security/password.ts for why
// this is a plain number instead of the library's const enum).
const ARGON2I_OPTIONS = { algorithm: 1, memoryCost: 12288, timeCost: 3, parallelism: 1 };

async function main() {
  const demoPassword = await hash("Demo-Client-2024!", ARGON2I_OPTIONS);

  const client = await prisma.user.upsert({
    where: { email: "demo.client@example.com" },
    update: {},
    create: {
      name: "Maria Gonzalez",
      email: "demo.client@example.com",
      emailVerified: true,
      role: "CLIENT",
      phone: "(956) 555-0110",
    },
  });

  await prisma.account.upsert({
    where: { id: `${client.id}-credential` },
    update: { password: demoPassword },
    create: {
      id: `${client.id}-credential`,
      userId: client.id,
      accountId: client.id,
      providerId: "credential",
      password: demoPassword,
    },
  });

  const autoPolicy = await prisma.policy.upsert({
    where: { policyNumber: "SGI-AUTO-100234" },
    update: {},
    create: {
      userId: client.id,
      policyNumber: "SGI-AUTO-100234",
      type: "AUTO",
      carrier: "Progressive",
      premiumCents: 128400,
      status: "ACTIVE",
      effectiveDate: new Date("2025-01-15"),
      expirationDate: new Date("2026-01-15"),
    },
  });

  const homePolicy = await prisma.policy.upsert({
    where: { policyNumber: "SGI-HOME-200981" },
    update: {},
    create: {
      userId: client.id,
      policyNumber: "SGI-HOME-200981",
      type: "HOME",
      carrier: "Safeco",
      premiumCents: 214500,
      status: "ACTIVE",
      effectiveDate: new Date("2025-03-01"),
      expirationDate: new Date("2026-03-01"),
    },
  });

  await prisma.document.deleteMany({ where: { userId: client.id } });
  await prisma.document.createMany({
    data: [
      {
        userId: client.id,
        policyId: autoPolicy.id,
        title: "Auto Policy Declarations Page",
        fileKey: "demo/auto-declarations.pdf",
        mimeType: "application/pdf",
        sizeBytes: 184_320,
      },
      {
        userId: client.id,
        policyId: autoPolicy.id,
        title: "Auto ID Cards",
        fileKey: "demo/auto-id-cards.pdf",
        mimeType: "application/pdf",
        sizeBytes: 92_160,
      },
      {
        userId: client.id,
        policyId: homePolicy.id,
        title: "Homeowners Policy Declarations",
        fileKey: "demo/home-declarations.pdf",
        mimeType: "application/pdf",
        sizeBytes: 256_000,
      },
    ],
  });

  console.log("Seeded demo client:", client.email, "(password: Demo-Client-2024!)");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
