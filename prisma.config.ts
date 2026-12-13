import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// Prisma CLI tidak membaca file env sendiri, jadi dimuat manual di sini.
// Migration memakai koneksi DIRECT (tanpa -pooler), bukan yang pooled.
config({ path: [".env.local", ".env"] });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL_UNPOOLED"),
  },
});
