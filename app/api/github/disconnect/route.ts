import { getCurrentUser } from "../../../../lib/session";
import { disconnectGithub } from "../../../../lib/services/github-connection";


export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  await disconnectGithub(user.id);
  return Response.json({ ok: true });
}
