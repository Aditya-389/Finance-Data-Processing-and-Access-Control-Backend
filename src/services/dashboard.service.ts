import { Prisma } from "@prisma/client";
import { prisma } from "../prisma/client";
import type {
  DashboardCategoriesQueryInput,
  DashboardSummaryQueryInput,
  DashboardTrendsQueryInput,
} from "../validators/dashboard.validator";

const toNumber = (value: unknown): number => {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  if (value && typeof value === "object" && "toString" in value) {
    const parsed = Number(String(value));
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  return 0;
};

const buildRecordWhere = (query: {
  startDate?: Date;
  endDate?: Date;
  includeDeleted: boolean;
  type?: "INCOME" | "EXPENSE";
}) => {
  return {
    ...(query.includeDeleted ? {} : { deletedAt: null }),
    ...(query.type ? { type: query.type } : {}),
    ...(query.startDate || query.endDate
      ? {
          date: {
            ...(query.startDate ? { gte: query.startDate } : {}),
            ...(query.endDate ? { lte: query.endDate } : {}),
          },
        }
      : {}),
  };
};

export const getSummary = async (query: DashboardSummaryQueryInput) => {
  const where = buildRecordWhere(query);

  const grouped = await prisma.financialRecord.groupBy({
    by: ["type"],
    where,
    _sum: {
      amount: true,
    },
    _count: {
      _all: true,
    },
  });

  const incomeRow = grouped.find((item) => item.type === "INCOME");
  const expenseRow = grouped.find((item) => item.type === "EXPENSE");

  const totalIncome = toNumber(incomeRow?._sum.amount);
  const totalExpense = toNumber(expenseRow?._sum.amount);

  return {
    totalIncome,
    totalExpense,
    netBalance: totalIncome - totalExpense,
    totalRecords: (incomeRow?._count._all ?? 0) + (expenseRow?._count._all ?? 0),
  };
};

export const getCategoryTotals = async (query: DashboardCategoriesQueryInput) => {
  const where = buildRecordWhere(query);

  const grouped = await prisma.financialRecord.groupBy({
    by: ["category"],
    where,
    _sum: {
      amount: true,
    },
    _count: {
      _all: true,
    },
    orderBy: {
      _sum: {
        amount: "desc",
      },
    },
    take: query.limit,
  });

  return grouped.map((item) => ({
    category: item.category,
    totalAmount: toNumber(item._sum.amount),
    recordCount: item._count._all,
  }));
};

type TrendRow = {
  bucket: Date;
  incomeTotal: Prisma.Decimal | number | string;
  expenseTotal: Prisma.Decimal | number | string;
  netTotal: Prisma.Decimal | number | string;
  recordCount: bigint | number;
};

export const getTrends = async (query: DashboardTrendsQueryInput) => {
  let whereClause = Prisma.sql`WHERE 1=1`;

  if (!query.includeDeleted) {
    whereClause = Prisma.sql`${whereClause} AND "deletedAt" IS NULL`;
  }

  if (query.startDate) {
    whereClause = Prisma.sql`${whereClause} AND "date" >= ${query.startDate}`;
  }

  if (query.endDate) {
    whereClause = Prisma.sql`${whereClause} AND "date" <= ${query.endDate}`;
  }

  const intervalLiteral =
    query.interval === "day"
      ? Prisma.sql`'day'`
      : query.interval === "week"
        ? Prisma.sql`'week'`
        : Prisma.sql`'month'`;

  const rows = await prisma.$queryRaw<TrendRow[]>(Prisma.sql`
    SELECT
      DATE_TRUNC(${intervalLiteral}, "date") AS bucket,
      COALESCE(SUM(CASE WHEN "type" = 'INCOME' THEN "amount" ELSE 0 END), 0) AS "incomeTotal",
      COALESCE(SUM(CASE WHEN "type" = 'EXPENSE' THEN "amount" ELSE 0 END), 0) AS "expenseTotal",
      COALESCE(SUM(CASE WHEN "type" = 'INCOME' THEN "amount" ELSE -"amount" END), 0) AS "netTotal",
      COUNT(*)::bigint AS "recordCount"
    FROM "FinancialRecord"
    ${whereClause}
    GROUP BY bucket
    ORDER BY bucket ASC
    LIMIT ${query.limit}
  `);

  return rows.map((row) => ({
    bucketStart: row.bucket,
    incomeTotal: toNumber(row.incomeTotal),
    expenseTotal: toNumber(row.expenseTotal),
    netTotal: toNumber(row.netTotal),
    recordCount: typeof row.recordCount === "bigint" ? Number(row.recordCount) : row.recordCount,
  }));
};