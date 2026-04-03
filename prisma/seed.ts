import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: "admin@finance.local" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@finance.local",
      password: "TEMP_PASSWORD_CHANGE_ME",
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  await prisma.user.upsert({
    where: { email: "analyst@finance.local" },
    update: {},
    create: {
      name: "Analyst User",
      email: "analyst@finance.local",
      password: "TEMP_PASSWORD_CHANGE_ME",
      role: "ANALYST",
      status: "ACTIVE",
    },
  });

  await prisma.user.upsert({
    where: { email: "viewer@finance.local" },
    update: {},
    create: {
      name: "Viewer User",
      email: "viewer@finance.local",
      password: "TEMP_PASSWORD_CHANGE_ME",
      role: "VIEWER",
      status: "ACTIVE",
    },
  });

  await prisma.financialRecord.createMany({
    data: [
      {
        userId: admin.id,
        amount: 50000.0,
        type: "INCOME",
        category: "Salary",
        date: new Date("2026-03-01T10:00:00.000Z"),
        notes: "Monthly salary",
      },
      {
        userId: admin.id,
        amount: 1200.0,
        type: "EXPENSE",
        category: "Food",
        date: new Date("2026-03-02T12:00:00.000Z"),
        notes: "Groceries",
      },
      {
        userId: admin.id,
        amount: 2500.0,
        type: "EXPENSE",
        category: "Transport",
        date: new Date("2026-03-03T09:00:00.000Z"),
        notes: "Fuel and maintenance",
      },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });