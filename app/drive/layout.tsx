import { Suspense, type ReactNode } from "react";

import { requireUserPage } from "../../lib/session";

/**
 * Semua halaman di bawah /drive wajib login.
 * Pemeriksaan session asli dilakukan di server di sini,
 * bukan hanya mengandalkan cookie di middleware/proxy.
 *
 * Guard dibungkus <Suspense> karena membaca session adalah
 * data dinamis per-request: Next.js 16 (Cache Components)
 * melarang akses seperti itu saat prerender tanpa batas Suspense.
 */
async function DriveGuard({ children }: { children: ReactNode }) {
  await requireUserPage();
  return children;
}

export default function DriveLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#fafafa] font-sans text-sm text-[#737373]">
          Memuat...
        </div>
      }
    >
      <DriveGuard>{children}</DriveGuard>
    </Suspense>
  );
}
