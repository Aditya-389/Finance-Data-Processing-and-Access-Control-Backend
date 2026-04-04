import bcrypt from "bcrypt";
import { PrismaClient, RecordType, Role, UserStatus } from "@prisma/client";

const prisma = new PrismaClient();
const SALT_ROUNDS = 10;

const seedUsers = [
  {
    name: "Admin User",
    email: "admin@finance.local",
    password: "Admin@12345",
    role: Role.ADMIN,
    status: UserStatus.ACTIVE,
  },
  {
    name: "Analyst User",
    email: "analyst@finance.local",
    password: "Analyst@12345",
    role: Role.ANALYST,
    status: UserStatus.ACTIVE,
  },
  {
    name: "Viewer User",
    email: "viewer@finance.local",
    password: "Viewer@12345",
    role: Role.VIEWER,
    status: UserStatus.ACTIVE,
  },
] as const;

async function main() {
  const [adminHash, analystHash, viewerHash] = await Promise.all([
    bcrypt.hash(seedUsers[0].password, SALT_ROUNDS),
    bcrypt.hash(seedUsers[1].password, SALT_ROUNDS),
    bcrypt.hash(seedUsers[2].password, SALT_ROUNDS),
  ]);

  const hashes = [adminHash, analystHash, viewerHash] as const;

  const upsertedUsers = await Promise.all(
    seedUsers.map((user, index) =>
      prisma.user.upsert({
        where: { email: user.email },
        update: {
          name: user.name,
          password: hashes[index],
          role: user.role,
          status: user.status,
        },
        create: {
          name: user.name,
          email: user.email,
          password: hashes[index],
          role: user.role,
          status: user.status,
        },
      }),
    ),
  );

  const admin = upsertedUsers.find((user) => user.email === "admin@finance.local");

  if (!admin) {
    throw new Error("Seed admin user not found after upsert");
  }

  await prisma.financialRecord.deleteMany({
    where: {
      notes: {
        startsWith: "[SEED]",
      },
    },
  });

  await prisma.financialRecord.createMany({
    data: [
      {
        userId: admin.id,
        amount: 50000,
        type: RecordType.INCOME,
        category: "Salary",
        date: new Date("2026-03-01T10:00:00.000Z"),
        notes: "[SEED] Monthly salary",
      },
      {
        userId: admin.id,
        amount: 1200,
        type: RecordType.EXPENSE,
        category: "Food",
        date: new Date("2026-03-02T12:00:00.000Z"),
        notes: "[SEED] Groceries",
      },
      {
        userId: admin.id,
        amount: 2500,
        type: RecordType.EXPENSE,
        category: "Transport",
        date: new Date("2026-03-03T09:00:00.000Z"),
        notes: "[SEED] Fuel and maintenance",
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