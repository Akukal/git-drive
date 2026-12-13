import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import { prisma } from "./db";
import { env } from "./env";

/**
 * Konfigurasi Better Auth (server).
 *
 * Dua cara masuk:
 * 1. Email + password (password di-hash oleh Better Auth).
 * 2. GitHub OAuth (OAuth App khusus login).
 *
 * Ini BUKAN izin storage. Akses repo GitHub user diatur terpisah
 * lewat GitHub App di Phase 3.
 */
export const auth = betterAuth({
  appName: "GitDrive",
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: [env.APP_URL],

  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    // TODO: ubah ke true setelah Resend terpasang dan
    // email verifikasi + reset password selesai dibuat.
    requireEmailVerification: false,
  },

  socialProviders: {
    github: {
      clientId: env.GITHUB_OAUTH_CLIENT_ID,
      clientSecret: env.GITHUB_OAUTH_CLIENT_SECRET,
    },
  },

  account: {
    accountLinking: {
      enabled: true,
      // Sengaja kosong: akun GitHub hanya terhubung otomatis ke akun
      // email yang sudah ada kalau email dari GitHub terverifikasi.
      // Ini mencegah pengambilalihan akun lewat email yang belum terbukti.
      trustedProviders: [],
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 hari
    updateAge: 60 * 60 * 24, // perpanjang maksimal sekali sehari
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5, // 5 menit
    },
  },

  // Rate limit aktif secara default di production.
  // Endpoint kredensial (sign-in/sign-up) punya aturan khusus
  // yang lebih ketat dari Better Auth sendiri.
  rateLimit: {
    window: 60,
    max: 100,
  },

  advanced: {
    useSecureCookies: env.NODE_ENV === "production",
  },

  // nextCookies harus selalu jadi plugin terakhir.
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
