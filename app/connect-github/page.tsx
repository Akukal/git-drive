import Link from "next/link";

import { requireUserPage } from "../../lib/session";

/**
 * Halaman menghubungkan GitHub App untuk storage.
 * Ini halaman lama yang sebelumnya tinggal di /login.
 * Tombolnya baru aktif di Phase 3, saat flow instalasi
 * GitHub App dan provisioning repository dibuat.
 */
export default async function ConnectGithubPage() {
  const user = await requireUserPage();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fafafa] font-sans antialiased text-[#171717] p-4">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl shadow-black/[0.04] border border-[#ececec]">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#e6f2eb] flex items-center justify-center text-[#137a4f] font-semibold text-lg">
            G
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              Hubungkan GitHub Storage
            </h1>
            <p className="text-xs text-[#737373]">
              Halo, {user.name}. Satu langkah lagi untuk mulai menyimpan file.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#f4f9f6] border border-[#dde9e1] space-y-2 mb-8">
          <span className="text-xs font-semibold text-[#137a4f] uppercase tracking-wider">
            Izin yang diminta
          </span>
          <ul className="text-xs text-[#525252] space-y-1.5 list-disc pl-4">
            <li>Membuat satu repository private khusus storage kamu</li>
            <li>Membaca dan menulis file hanya di repository tersebut</li>
            <li>Melihat alamat email GitHub kamu</li>
          </ul>
          <p className="text-xs text-[#525252]">
            GitDrive tidak meminta password GitHub kamu dan tidak bisa
            mengakses repository lain milikmu.
          </p>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            disabled
            className="w-full flex items-center justify-center gap-2.5 h-11 px-4 rounded-xl bg-[#137a4f] text-white font-medium text-sm opacity-60 cursor-not-allowed"
          >
            Hubungkan GitHub (segera, Phase 3)
          </button>
          <Link
            href="/drive/my-drive"
            className="w-full flex items-center justify-center h-10 px-4 rounded-xl bg-transparent text-[#525252] font-medium text-sm hover:bg-[#f0f0f1] transition-colors"
          >
            Nanti saja, ke My Drive
          </Link>
        </div>
      </div>
    </div>
  );
}
