import { env } from "../env";

/**
 * State anti-CSRF untuk flow connect GitHub.
 * State ditandatangani HMAC, terikat ke userId yang memulai flow,
 * dan kedaluwarsa dalam 10 menit. State yang sama disimpan di cookie
 * HttpOnly dan dikirim ke GitHub; callback wajib cocok keduanya.
 */

export const GITHUB_STATE_COOKIE = "gitdrive_github_state";
const STATE_TTL_MS = 10 * 60 * 1000;

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

async function sign(payload: string): Promise<string> {
  const keyMaterial = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(env.BETTER_AUTH_SECRET),
  );
  const key = await crypto.subtle.importKey(
    "raw",
    keyMaterial,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload),
  );
  return toBase64Url(new Uint8Array(signature));
}

export async function createGithubState(userId: string): Promise<string> {
  const nonce = toBase64Url(crypto.getRandomValues(new Uint8Array(24)));
  const expiresAt = Date.now() + STATE_TTL_MS;
  const payload = `${userId}.${nonce}.${expiresAt}`;
  return `${payload}.${await sign(payload)}`;
}

export async function verifyGithubState(
  state: string | null,
  expectedUserId: string,
): Promise<boolean> {
  if (!state) return false;
  const parts = state.split(".");
  if (parts.length !== 4) return false;

  const [userId, nonce, expiresAtRaw, signature] = parts;
  if (userId !== expectedUserId || !nonce) return false;

  const expiresAt = Number(expiresAtRaw);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  const expected = await sign(`${userId}.${nonce}.${expiresAtRaw}`);
  if (expected.length !== signature.length) return false;

  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  }
  return diff === 0;
}
