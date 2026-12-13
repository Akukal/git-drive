import Link from "next/link";
import { Suspense } from "react";

import DisconnectGithubButton from "../../components/DisconnectGithubButton";
import { requireUserPage } from "../../lib/session";
import { getStorageStatus } from "../../lib/services/github-connection";

const errorMessages: Record<string, string> = {
  "invalid-state":
    "Sesi menghubungkan GitHub sudah kedaluwarsa. Mulai lagi dari tombol di bawah.",
  "missing-parameters":
    "GitHub tidak mengirim data yang lengkap. Coba hubungkan lagi.",
  "installation-request-pending":
    "Instalasi menunggu persetujuan pemilik akun/organisasi di GitHub. Setelah disetujui, hubungkan lagi dari sini.",
  "installation-not-found":
    "Instalasi GitHub App tidak ditemukan untuk akun ini. Coba hubungkan lagi.",
  "organization-not-supported":
    "Storage hanya bisa dihubungkan ke akun GitHub pribadi, bukan organisasi.",
  "installation-mismatch":
    "Instalasi GitHub tidak cocok dengan akun yang mengotorisasi.",
  "github-account-in-use":
    "Akun GitHub ini sudah terhubung ke akun GitDrive lain.",
  "repo-not-private":
    "Repository storage sudah ada tapi tidak private. Ubah jadi private atau hapus dulu di GitHub, lalu hubungkan lagi.",
  "installation-no-repo-access":
    "GitHub App belum punya akses ke repository storage. Buka pengaturan instalasi di GitHub, beri akses ke repository tersebut, lalu hubungkan lagi.",
  "connect-failed":
    "Menghubungkan GitHub gagal. Coba lagi; kalau tetap gagal, periksa log server.",
};

async function ConnectGithubContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; status?: string }>;
}) {
  const user = await requireUserPage();
  const { error, status } = await searchParams;
  const storage = await getStorageStatus(user.id);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fafafa] font-sans antialiased text-[#171717] p-4">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl shadow-black/[0.04] border border-[#ececec]">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#e6f2eb] flex items-center justify-center text-[#137a4f] font-semibold text-lg">
            G
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              {storage.connected
                ? "GitHub Storage Terhubung"
                : "Hubungkan GitHub Storage"}
            </h1>
            <p className="text-xs text-[#737373]">
              Halo, {user.name}.{" "}
              {storage.connected
                ? "File kamu disimpan di repository private milikmu."
                : "Satu langkah lagi untuk mulai menyimpan file."}
            </p>
          </div>
        </div>

        {error && errorMessages[error] && (
          <p
            role="alert"
            className="mb-5 text-sm text-[#b42318] bg-[#fef3f2] border border-[#fecdca] rounded-xl px-3.5 py-2.5"
          >
            {errorMessages[error]}
          </p>
        )}
        {status === "already-connected" && storage.connected && (
          <p className="mb-5 text-sm text-[#0e5c3c] bg-[#f4f9f6] border border-[#dde9e1] rounded-xl px-3.5 py-2.5">
            GitHub kamu sudah terhubung, tidak perlu menghubungkan lagi.
          </p>
        )}

        {storage.connected && storage.repository ? (
          <div className="space-y-5">
            <dl className="p-4 rounded-xl bg-[#f4f9f6] border border-[#dde9e1] text-sm space-y-2">
              <div className="flex justify-between gap-4">
                <dt className="text-[#737373]">Akun GitHub</dt>
                <dd className="font-medium">@{storage.githubLogin}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#737373]">Repository</dt>
                <dd className="font-mono text-xs font-medium break-all text-right">
                  {storage.repository.owner}/{storage.repository.name}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#737373]">Branch</dt>
                <dd className="font-medium">
                  {storage.repository.defaultBranch}
                </dd>
              </div>
            </dl>

            <Link
              href="/drive/my-drive"
              className="w-full flex items-center justify-center h-11 px-4 rounded-xl bg-[#137a4f] text-white font-medium text-sm hover:bg-[#0e5c3c] transition-all shadow-md shadow-[#137a4f]/20"
            >
              Ke My Drive
            </Link>
            <DisconnectGithubButton />
            <p className="text-xs text-[#737373]">
              Memutuskan koneksi tidak menghapus repository atau file kamu.
              Untuk mencabut izin sepenuhnya, uninstall GitHub App dari
              pengaturan GitHub kamu.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-[#f4f9f6] border border-[#dde9e1] space-y-2">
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
              <a
                href="/api/github/connect"
                className="w-full flex items-center justify-center gap-2.5 h-11 px-4 rounded-xl bg-[#137a4f] text-white font-medium text-sm hover:bg-[#0e5c3c] transition-all shadow-md shadow-[#137a4f]/20"
              >
                Hubungkan GitHub
              </a>
              <Link
                href="/drive/my-drive"
                className="w-full flex items-center justify-center h-10 px-4 rounded-xl bg-transparent text-[#525252] font-medium text-sm hover:bg-[#f0f0f1] transition-colors"
              >
                Nanti saja, ke My Drive
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Konten halaman membaca session + database (data per-request),
 * jadi dibungkus <Suspense> agar tidak memblokir prerender
 * di Next.js 16 Cache Components.
 */
export default function ConnectGithubPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; status?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#fafafa] font-sans text-sm text-[#737373]">
          Memuat...
        </div>
      }
    >
      <ConnectGithubContent searchParams={searchParams} />
    </Suspense>
  );
}
