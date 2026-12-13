import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "./auth";

/**
 * Ambil session user yang sedang login (server).
 * Mengembalikan null kalau belum login.
 */
export async function getCurrentSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

/**
 * Untuk Route Handler API: kembalikan user, atau null kalau belum login.
 * Pemanggil yang menentukan respons 401-nya.
 */
export async function getCurrentUser() {
  const session = await getCurrentSession();
  return session?.user ?? null;
}

/**
 * Untuk halaman terproteksi: lempar ke /login kalau belum login.
 */
export async function requireUserPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }
  return session.user;
}
