import { getCurrentUser } from "../../../../lib/session";
import { getStorageStatus } from "../../../../lib/services/github-connection";


/**
 * Status koneksi storage + pemakaian kuota user yang login.
 * Tidak pernah mengembalikan token atau kredensial apa pun.
 */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const status = await getStorageStatus(user.id);
  return Response.json(status);
}
