import { z } from "zod";

/**
 * Validasi environment variables di server.
 *
 * File ini hanya boleh diimpor dari kode server (Route Handler,
 * Server Component, service). Jangan pernah mengimpornya dari
 * komponen client, karena isinya termasuk secret.
 *
 * Kalau ada variabel yang hilang/salah format, aplikasi berhenti
 * saat startup dengan menyebut NAMA variabelnya saja,
 * tidak pernah mencetak nilainya.
 */
const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  APP_URL: z.url(),
  BETTER_AUTH_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32),

  DATABASE_URL: z.string().min(1),
  DATABASE_URL_UNPOOLED: z.string().min(1),

  GITHUB_OAUTH_CLIENT_ID: z.string().min(1),
  GITHUB_OAUTH_CLIENT_SECRET: z.string().min(1),

  GITHUB_APP_ID: z.string().regex(/^\d+$/, "harus berupa angka"),
  GITHUB_APP_SLUG: z.string().min(1),
  GITHUB_APP_CLIENT_ID: z.string().min(1),
  GITHUB_APP_CLIENT_SECRET: z.string().min(1),
  GITHUB_APP_PRIVATE_KEY_BASE64: z
    .string()
    .min(1)
    .refine(
      (value) =>
        Buffer.from(value, "base64")
          .toString("utf8")
          .includes("PRIVATE KEY"),
      "bukan private key PEM yang di-encode Base64",
    ),
  GITHUB_WEBHOOK_SECRET: z.string().min(16),

  CREDENTIAL_ENCRYPTION_KEY: z.string().min(32),

  // Opsional sampai fitur verifikasi email / reset password dibuat.
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),

  MAX_UPLOAD_SIZE_MB: z.coerce.number().int().positive().default(10),
  DEFAULT_USER_QUOTA_MB: z.coerce.number().int().positive().default(1024),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const problems = parsed.error.issues
    .map((issue) => `- ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  throw new Error(
    `Environment variables belum benar. Periksa .env.local kamu:\n${problems}`,
  );
}

export const env = parsed.data;
