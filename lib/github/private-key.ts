import { env } from "../env";

/**
 * Private key GitHub App dari env (Base64 satu baris).
 *
 * File .pem dari GitHub berformat PKCS#1 ("BEGIN RSA PRIVATE KEY").
 * Node menerima format itu, tapi WebCrypto di Cloudflare Workers
 * hanya menerima PKCS#8 ("BEGIN PRIVATE KEY"). Supaya kode yang sama
 * jalan di lokal dan di Workers, PKCS#1 dibungkus ulang jadi PKCS#8
 * di sini. Isi kuncinya sama persis, hanya bungkus DER-nya yang beda.
 */

function encodeLength(length: number): number[] {
  if (length < 0x80) return [length];
  const bytes: number[] = [];
  let value = length;
  while (value > 0) {
    bytes.unshift(value & 0xff);
    value >>= 8;
  }
  return [0x80 | bytes.length, ...bytes];
}

function encodeTlv(tag: number, content: Uint8Array): Uint8Array {
  return Uint8Array.from([tag, ...encodeLength(content.length), ...content]);
}

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const result = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}

function pemToDer(pem: string): Uint8Array {
  const base64 = pem
    .replace(/-----BEGIN [^-]+-----/, "")
    .replace(/-----END [^-]+-----/, "")
    .replace(/\s/g, "");
  const binary = atob(base64);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function derToPem(der: Uint8Array): string {
  let binary = "";
  for (const byte of der) binary += String.fromCharCode(byte);
  const base64 = btoa(binary);
  const lines = base64.match(/.{1,64}/g) ?? [];
  return [
    "-----BEGIN PRIVATE KEY-----",
    ...lines,
    "-----END PRIVATE KEY-----",
    "",
  ].join("\n");
}

function pkcs1ToPkcs8(pkcs1Der: Uint8Array): Uint8Array {
  // PrivateKeyInfo ::= SEQUENCE {
  //   version INTEGER 0,
  //   algorithm AlgorithmIdentifier (rsaEncryption + NULL),
  //   privateKey OCTET STRING (isi PKCS#1 apa adanya)
  // }
  const version = encodeTlv(0x02, Uint8Array.from([0x00]));
  const rsaOid = Uint8Array.from([
    0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01,
  ]);
  const nullValue = Uint8Array.from([0x05, 0x00]);
  const algorithm = encodeTlv(0x30, concat([rsaOid, nullValue]));
  const privateKey = encodeTlv(0x04, pkcs1Der);
  return encodeTlv(0x30, concat([version, algorithm, privateKey]));
}

export function getGithubAppPrivateKey(): string {
  const pem = Buffer.from(
    env.GITHUB_APP_PRIVATE_KEY_BASE64,
    "base64",
  ).toString("utf8");

  if (pem.includes("BEGIN RSA PRIVATE KEY")) {
    return derToPem(pkcs1ToPkcs8(pemToDer(pem)));
  }
  return pem;
}
