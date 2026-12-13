import { prisma } from "../../../lib/db";

// Endpoint cek kesehatan sederhana untuk memastikan aplikasi
// bisa menjangkau database. Tidak mengembalikan data apa pun.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ ok: true, database: "connected" });
  } catch {
    return Response.json(
      { ok: false, database: "unreachable" },
      { status: 503 },
    );
  }
}
