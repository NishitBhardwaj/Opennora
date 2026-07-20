import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Openora database...");

  const admin = await prisma.user.upsert({
    where: { email: "admin@openora.com" },
    update: {},
    create: {
      email: "admin@openora.com",
      passwordHash: "CHANGE_ME_IN_PRODUCTION",
      fullName: "Openora Admin",
      role: "ADMIN",
      emailVerified: true,
    },
  });

  console.log(`Created admin user: ${admin.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
