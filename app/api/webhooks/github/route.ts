import { prisma } from "../../../../lib/db";
import { env } from "../../../../lib/env";


/**
 * Webhook GitHub App. Baru aktif setelah webhook dinyalakan
 * di pengaturan GitHub App (butuh URL publik, jadi setelah deploy).
 * Signature wajib diverifikasi sebelum payload diproses.
 */

async function verifySignature(
  rawBody: string,
  signatureHeader: string | null,
): Promise<boolean> {
  if (!signatureHeader?.startsWith("sha256=")) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(env.GITHUB_WEBHOOK_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(rawBody),
  );
  const expected =
    "sha256=" +
    [...new Uint8Array(mac)]
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");

  if (expected.length !== signatureHeader.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ signatureHeader.charCodeAt(i);
  }
  return diff === 0;
}

interface WebhookPayload {
  action?: string;
  installation?: { id?: number };
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-hub-signature-256");
  const event = request.headers.get("x-github-event");

  if (!(await verifySignature(rawBody, signature))) {
    return Response.json({ error: "invalid signature" }, { status: 401 });
  }

  let payload: WebhookPayload;
  try {
    payload = JSON.parse(rawBody) as WebhookPayload;
  } catch {
    return Response.json({ error: "invalid payload" }, { status: 400 });
  }

  const installationId = payload.installation?.id;
  if (event === "installation" && installationId) {
    if (payload.action === "deleted") {
      await prisma.githubConnection.updateMany({
        where: { installationId: BigInt(installationId) },
        data: {
          status: "REVOKED",
          encryptedAccessToken: null,
          encryptedRefreshToken: null,
          accessTokenExpiresAt: null,
          refreshTokenExpiresAt: null,
        },
      });
    } else if (payload.action === "suspend") {
      await prisma.githubConnection.updateMany({
        where: { installationId: BigInt(installationId) },
        data: { status: "ERROR" },
      });
    }
  }

  return Response.json({ ok: true });
}
