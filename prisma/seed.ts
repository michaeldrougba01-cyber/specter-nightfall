// Seeds the single Owner account from environment variables.
// Run with: npm run db:seed
// Never commit real credentials — OWNER_EMAIL / OWNER_PASSWORD come from .env,
// which is gitignored.

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.OWNER_EMAIL;
  const password = process.env.OWNER_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "OWNER_EMAIL and OWNER_PASSWORD must be set in .env before seeding."
    );
  }
  if (password.length < 12) {
    throw new Error("OWNER_PASSWORD must be at least 12 characters.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const owner = await prisma.owner.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash },
  });

  console.log(`Owner account ready: ${owner.email}`);

  // A couple of illustrative public records so the site isn't empty on first run.
  await prisma.update.create({
    data: {
      headline: "Project Nightfall initiated",
      body: "Investigation platform stood up. Public leads intake is now open. No findings are verified yet.",
      state: "PUBLIC",
    },
  });

  await prisma.timelineEvent.create({
    data: {
      title: "Investigation opened",
      description: "Project Nightfall case file opened; public lead submission enabled.",
      eventDate: new Date(),
      category: "report",
      state: "PUBLIC",
    },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
