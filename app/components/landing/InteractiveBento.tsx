"use client";

import {
  Box,
  Check,
  Database,
  FileText,
  Filter,
  FolderLock,
  Image as ImageIcon,
  Layers,
  Music2,
  Search,
  Shield,
} from "lucide-react";
import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { ScrollReveal } from "./ScrollReveal";

function SpotlightCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 50, y: 50, active: false });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCoords({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setCoords((prev) => ({ ...prev, active: false }))}
      className={`group relative overflow-hidden rounded-3xl border border-[#dce8e0] bg-white p-6 sm:p-7 shadow-[0_6px_24px_rgba(16,32,22,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#b6d5c3] hover:shadow-[0_18px_40px_rgba(16,32,22,0.08)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${coords.x}% ${coords.y}%, rgba(19, 122, 79, 0.08), transparent 65%)`,
        }}
      />
      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </div>
  );
}

const MINI_FILES = [
  { name: "scene-final.blend", ext: ".blend", size: "212 MB", kind: "3d" },
  { name: "contract-signed.pdf", ext: ".pdf", size: "2.1 MB", kind: "doc" },
  { name: "bali-043.jpg", ext: ".jpg", size: "4.8 MB", kind: "img" },
  { name: "interview-notes.m4a", ext: ".m4a", size: "18.4 MB", kind: "aud" },
];

const MINI_EXTS = [".blend", ".pdf", ".jpg", ".m4a"];

export function InteractiveBento() {
  const [authTab, setAuthTab] = useState<"oauth" | "app">("app");
  const [selectedExts, setSelectedExts] = useState<string[]>([".blend"]);
  const [searchQuery, setSearchQuery] = useState("bali");
  const [providerTab, setProviderTab] = useState<"github" | "r2">("github");

  const toggleExt = (ext: string) => {
    setSelectedExts((prev) =>
      prev.includes(ext) ? prev.filter((item) => item !== ext) : [...prev, ext],
    );
  };

  const filteredMiniFiles = MINI_FILES.filter(
    (file) => selectedExts.length === 0 || selectedExts.includes(file.ext),
  );

  const searchHits = MINI_FILES.filter((file) =>
    file.name.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  return (
    <section id="fitur" className="py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#e6f2eb] px-3 py-1 text-[12px] font-semibold text-[#0E5C3C]">
              Kenapa GitDrive
            </span>
            <h2 className="mt-4 text-[30px] font-semibold leading-tight tracking-[-0.02em] text-[#101813] sm:text-[40px]">
              Dibangun untuk kebebasan data, bukan sekadar tampilan cantik.
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-[#526057]">
              Setiap bagian di halaman ini bisa kamu klik dan coba langsung. Ini bukan
              mockup mati—ini cara kerja GitDrive yang sebenarnya.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {/* Card 1 */}
          <ScrollReveal className="lg:col-span-7" delayMs={50}>
            <SpotlightCard className="h-full">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#e6f2eb] text-[#137A4F]">
                    <FolderLock className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-[20px] font-semibold text-[#111814]">
                    Login & Izin Storage Sengaja Dipisah
                  </h3>
                  <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-[#526057]">
                    Kamu bisa masuk pakai email biasa atau GitHub OAuth, lalu baru
                    hubungkan GitHub App khusus saat siap membuat repo privat{" "}
                    <code className="font-mono text-[13px] text-[#0E5C3C]">
                      gitdrive-storage-*
                    </code>
                    . Token sensitif selalu dienkripsi di server, tidak pernah bocor ke
                    browser.
                  </p>
                </div>
              </div>

              {/* Interactive switcher */}
              <div className="mt-6 rounded-2xl border border-[#e5eee8] bg-[#f7faf8] p-4">
                <div className="inline-flex rounded-xl bg-[#e9f0ec] p-1">
                  <button
                    type="button"
                    onClick={() => setAuthTab("app")}
                    className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-all ${
                      authTab === "app"
                        ? "bg-white text-[#0E5C3C] shadow-xs"
                        : "text-[#58675e] hover:text-[#111814]"
                    }`}
                  >
                    GitHub Storage App
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthTab("oauth")}
                    className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-all ${
                      authTab === "oauth"
                        ? "bg-white text-[#0E5C3C] shadow-xs"
                        : "text-[#58675e] hover:text-[#111814]"
                    }`}
                  >
                    Identitas & Sesi Login
                  </button>
                </div>

                <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
                  {authTab === "app" ? (
                    <>
                      <div className="flex items-start gap-2.5 rounded-xl bg-white p-3 border border-[#e3ece6]">
                        <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#137A4F]" />
                        <div>
                          <p className="text-[12.5px] font-semibold text-[#111814]">
                            Repo Privat Default
                          </p>
                          <p className="text-[11.5px] text-[#5e6d64]">
                            Otomatis dibuat khusus akunmu, terisolasi dari repo lain.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5 rounded-xl bg-white p-3 border border-[#e3ece6]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#137A4F]" />
                        <div>
                          <p className="text-[12.5px] font-semibold text-[#111814]">
                            Putus Koneksi Aman
                          </p>
                          <p className="text-[11.5px] text-[#5e6d64]">
                            Cabut akses kapan saja tanpa menghapus file di GitHub-mu.
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-start gap-2.5 rounded-xl bg-white p-3 border border-[#e3ece6]">
                        <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#137A4F]" />
                        <div>
                          <p className="text-[12.5px] font-semibold text-[#111814]">
                            Email atau GitHub OAuth
                          </p>
                          <p className="text-[11.5px] text-[#5e6d64]">
                            Sesi server-managed dengan cookie HTTP-only terproteksi.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5 rounded-xl bg-white p-3 border border-[#e3ece6]">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#137A4F]" />
                        <div>
                          <p className="text-[12.5px] font-semibold text-[#111814]">
                            Tanpa Password GitHub
                          </p>
                          <p className="text-[11.5px] text-[#5e6d64]">
                            Tidak pernah meminta password GitHub atau copy-paste PAT manual.
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </SpotlightCard>
          </ScrollReveal>

          {/* Card 2 */}
          <ScrollReveal className="lg:col-span-5" delayMs={120}>
            <SpotlightCard className="h-full">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#e6f2eb] text-[#137A4F]">
                <Filter className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-[20px] font-semibold text-[#111814]">
                Filter Ekstensi Suka-Suka
              </h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[#526057]">
                Nggak dipaksa ikut kategori kaku. Klik ekstensi yang memang ada di
                drivemu untuk langsung menyaring daftar file:
              </p>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {MINI_EXTS.map((ext) => {
                  const active = selectedExts.includes(ext);
                  return (
                    <button
                      key={ext}
                      type="button"
                      onClick={() => toggleExt(ext)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[12px] transition-all duration-150 ${
                        active
                          ? "border-[#bfdccb] bg-[#e6f2eb] text-[#0E5C3C] font-semibold shadow-2xs"
                          : "border-[#e1e9e4] bg-[#f8faf9] text-[#5b6961] hover:border-[#bdd7c7]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          active ? "bg-[#137A4F]" : "bg-[#b9c6be]"
                        }`}
                      />
                      {ext}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 space-y-1.5 rounded-2xl border border-[#e8efe9] bg-[#fafcfb] p-3">
                {filteredMiniFiles.map((file) => (
                  <div
                    key={file.name}
                    className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-[12.5px] border border-[#edf2ef]"
                  >
                    <span className="flex items-center gap-2 font-medium text-[#17211b]">
                      {file.kind === "3d" && <Box className="h-3.5 w-3.5 text-[#8A63B8]" />}
                      {file.kind === "doc" && (
                        <FileText className="h-3.5 w-3.5 text-[#D98A2B]" />
                      )}
                      {file.kind === "img" && (
                        <ImageIcon className="h-3.5 w-3.5 text-[#2F7FC1]" />
                      )}
                      {file.kind === "aud" && (
                        <Music2 className="h-3.5 w-3.5 text-[#8A63B8]" />
                      )}
                      {file.name}
                    </span>
                    <span className="font-mono text-[11px] text-[#6d7b73]">
                      {file.size}
                    </span>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </ScrollReveal>

          {/* Card 3 */}
          <ScrollReveal className="lg:col-span-5" delayMs={160}>
            <SpotlightCard className="h-full">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#e6f2eb] text-[#137A4F]">
                <Database className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-[20px] font-semibold text-[#111814]">
                Metadata Cepat di PostgreSQL
              </h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[#526057]">
                Isi file tinggal di GitHub, tapi struktur folder dan nama file diindeks
                di PostgreSQL. Coba ketik nama file di bawah ini:
              </p>

              <div className="mt-5 rounded-2xl border border-[#e4ede7] bg-[#f7faf8] p-3.5">
                <label className="flex items-center gap-2 rounded-xl border border-[#d7e5dc] bg-white px-3 py-2">
                  <Search className="h-4 w-4 text-[#6d7c73]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari misal: bali, blend, pdf..."
                    aria-label="Uji pencarian metadata"
                    className="w-full bg-transparent text-[13px] text-[#111814] outline-none placeholder:text-[#8d9a92]"
                  />
                </label>

                <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#5e6d64]">
                  <span>{searchHits.length} hasil cocok</span>
                  <span className="font-mono text-[#137A4F]">index hit</span>
                </div>

                <div className="mt-2 space-y-1.5">
                  {searchHits.length > 0 ? (
                    searchHits.slice(0, 2).map((hit) => (
                      <div
                        key={hit.name}
                        className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-[12px] border border-[#e7efe9]"
                      >
                        <span className="font-medium text-[#152019]">
                          {hit.name}
                        </span>
                        <span className="font-mono text-[11px] text-[#137A4F]">
                          {hit.ext}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="py-2 text-center text-[12px] text-[#6d7c73]">
                      Tidak ada file cocok untuk &ldquo;{searchQuery}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            </SpotlightCard>
          </ScrollReveal>

          {/* Card 4 */}
          <ScrollReveal className="lg:col-span-7" delayMs={220}>
            <SpotlightCard className="h-full">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#e6f2eb] text-[#137A4F]">
                  <Layers className="h-5 w-5" />
                </span>
                <div className="inline-flex rounded-xl border border-[#dce8e0] bg-[#f7faf8] p-1">
                  <button
                    type="button"
                    onClick={() => setProviderTab("github")}
                    className={`rounded-lg px-3 py-1 font-mono text-[11.5px] transition-all ${
                      providerTab === "github"
                        ? "bg-[#137A4F] text-white shadow-xs"
                        : "text-[#58675e] hover:text-[#111814]"
                    }`}
                  >
                    GitHubStorageProvider
                  </button>
                  <button
                    type="button"
                    onClick={() => setProviderTab("r2")}
                    className={`rounded-lg px-3 py-1 font-mono text-[11.5px] transition-all ${
                      providerTab === "r2"
                        ? "bg-[#137A4F] text-white shadow-xs"
                        : "text-[#58675e] hover:text-[#111814]"
                    }`}
                  >
                    R2StorageProvider
                  </button>
                </div>
              </div>

              <h3 className="mt-4 text-[20px] font-semibold text-[#111814]">
                Arsitektur Modular yang Tidak Mengunci Masa Depan
              </h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[#526057]">
                Di balik layar, GitDrive memakai kontrak{" "}
                <code className="font-mono text-[13px] text-[#0E5C3C]">
                  StorageProvider
                </code>{" "}
                yang bersih. Hari ini filemu tersimpan di GitHub privat; suatu saat butuh
                storage objek seperti Cloudflare R2? Backend bisa diperluas tanpa merombak
                aplikasi.
              </p>

              <pre className="mt-5 overflow-x-auto rounded-2xl border border-[#dce8e0] bg-[#101914] p-4 font-mono text-[12px] leading-relaxed text-[#d7efe1]">
                <code>
                  {providerTab === "github"
                    ? `// Aktif sekarang (MVP): Private GitHub Repository
class GitHubStorageProvider implements StorageProvider {
  repo = "user/gitdrive-storage-a1b2c3"; // private: true
  async createFile(input) {
    return commitBlobAndTree(this.repo, input.path, input.stream);
  }
}`
                    : `// Ekspansi masa depan tanpa ubah UI & database service
class R2StorageProvider implements StorageProvider {
  bucket = "gitdrive-objects-prod";
  async createFile(input) {
    return putObjectStream(this.bucket, input.path, input.stream);
  }
}`}
                </code>
              </pre>
            </SpotlightCard>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
