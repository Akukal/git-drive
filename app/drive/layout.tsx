import type { ReactNode } from "react";

import { requireUserPage } from "../../lib/session";

/**
 * Semua halaman di bawah /drive wajib login.
 * Pemeriksaan session asli dilakukan di server di sini,
 * bukan hanya mengandalkan cookie di middleware/proxy.
 */
export default async function DriveLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireUserPage();
  return children;
}
