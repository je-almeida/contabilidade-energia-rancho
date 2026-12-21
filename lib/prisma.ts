import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client";
import { resolve } from "node:path";

const globalPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalPrisma.prisma ?? new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? `file:${resolve("prisma/dev.db").replaceAll("\\", "/")}`,
  }),
});

if (process.env.NODE_ENV !== "production") globalPrisma.prisma = prisma;
