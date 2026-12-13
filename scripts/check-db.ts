import { config } from "dotenv";

// Script ini dijalankan di luar Next.js (lewat tsx),
// jadi file env dimuat manual sebelum mengimpor lib/db.
config({ path: [".env.local", ".env"] });

async function main() {
  const { prisma } = await import("../lib/db");

  try {
    const [row] = await prisma.$queryRaw<{ version: string }[]>`
      SELECT version() AS version
    `;
    const userCount = await prisma.user.count();

    console.log("Koneksi database: OK");
    console.log("Versi PostgreSQL:", row.version);
    console.log("Jumlah user saat ini:", userCount);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Koneksi database: GAGAL");
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
