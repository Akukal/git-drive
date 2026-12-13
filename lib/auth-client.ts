import { createAuthClient } from "better-auth/react";

/**
 * Client Better Auth untuk komponen browser.
 * Tanpa baseURL: otomatis memakai origin yang sama,
 * jadi aman di localhost maupun production.
 */
export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
