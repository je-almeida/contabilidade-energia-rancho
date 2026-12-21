import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("Defina DATABASE_URL para conectar ao PostgreSQL.");
const connectionUrl = new URL(databaseUrl);
if (!["postgres:", "postgresql:"].includes(connectionUrl.protocol)) {
  throw new Error("DATABASE_URL deve apontar para PostgreSQL.");
}
const schema = connectionUrl.searchParams.get("schema") ?? undefined;
connectionUrl.searchParams.delete("schema");

const globalPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalPrisma.prisma ?? new PrismaClient({
  adapter: new PrismaPg({ connectionString: connectionUrl.toString() }, { schema }),
});

if (process.env.NODE_ENV !== "production") globalPrisma.prisma = prisma;
