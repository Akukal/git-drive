import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient } from "../generated/prisma/client";
import { env } from "./env";

/**
 * Satu instance Prisma Client untuk seluruh aplikasi.
 *
 * Runtime memakai DATABASE_URL yang pooled (host mengandung -pooler).
 * Di mode development, instance disimpan di global supaya hot reload
 * Next.js tidak membuat koneksi baru terus-menerus.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const adapter = new PrismaNeon({
    connectionString: env.DATABASE_URL,
  });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
