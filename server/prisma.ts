import { PrismaClient } from "@prisma/client";
import { pgAdapter } from "../prisma.config";

// Singleton Prisma client using the pg adapter.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter: pgAdapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}