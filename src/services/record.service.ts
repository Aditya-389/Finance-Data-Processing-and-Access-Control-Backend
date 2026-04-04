import { prisma } from "../prisma/client";
import { ApiError } from "../utils/apiError";
import type { CreateRecordInput, ListRecordsQueryInput, UpdateRecordInput } from "../validators/record.validator";

const recordSelect = {
  id: true,
  userId: true,
  amount: true,
  type: true,
  category: true,
  date: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
} as const;

export const createRecord = async (payload: CreateRecordInput, createdByUserId?: string) => {
  const record = await prisma.financialRecord.create({
    data: {
      userId: createdByUserId,
      amount: payload.amount,
      type: payload.type,
      category: payload.category,
      date: payload.date,
      notes: payload.notes,
    },
    select: recordSelect,
  });

  return record;
};

export const listRecords = async (query: ListRecordsQueryInput) => {
  const { page, limit, type, category, startDate, endDate, includeDeleted, sortBy, sortOrder } = query;

  const where = {
    ...(includeDeleted ? {} : { deletedAt: null }),
    ...(type ? { type } : {}),
    ...(category
      ? {
          category: {
            contains: category,
            mode: "insensitive" as const,
          },
        }
      : {}),
    ...(startDate || endDate
      ? {
          date: {
            ...(startDate ? { gte: startDate } : {}),
            ...(endDate ? { lte: endDate } : {}),
          },
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.financialRecord.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        [sortBy]: sortOrder,
      },
      select: recordSelect,
    }),
    prisma.financialRecord.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const findActiveRecordById = async (id: string) => {
  const record = await prisma.financialRecord.findFirst({
    where: {
      id,
      deletedAt: null,
    },
    select: {
      id: true,
    },
  });

  if (!record) {
    throw new ApiError(404, "Record not found");
  }

  return record;
};

export const updateRecord = async (id: string, payload: UpdateRecordInput) => {
  await findActiveRecordById(id);

  const record = await prisma.financialRecord.update({
    where: { id },
    data: {
      ...(payload.amount !== undefined ? { amount: payload.amount } : {}),
      ...(payload.type !== undefined ? { type: payload.type } : {}),
      ...(payload.category !== undefined ? { category: payload.category } : {}),
      ...(payload.date !== undefined ? { date: payload.date } : {}),
      ...(payload.notes !== undefined ? { notes: payload.notes } : {}),
    },
    select: recordSelect,
  });

  return record;
};

export const softDeleteRecord = async (id: string) => {
  await findActiveRecordById(id);

  const record = await prisma.financialRecord.update({
    where: { id },
    data: {
      deletedAt: new Date(),
    },
    select: recordSelect,
  });

  return record;
};