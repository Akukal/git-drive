"use client";

import {
  AlertCircle,
  CheckCircle2,
  GitCommitHorizontal,
  History,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { useState } from "react";
import { ScrollReveal } from "./ScrollReveal";

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Validasi & Catat Upload Job",
    subtitle: "Server mengecek nama file, path aman, kuota, lalu membuat status pending.",
    code: `{
  "jobId": "job_9821f",
  "fileName": "character-rig.fbx",
  "maxLimit": "50 MB",
  "pathSafe": true,
  "status": "processing"
}`,
  },
  {
    step: "02",
    title: "Commit ke Repo Privat GitHub",
    subtitle: "GitHub App mengirim payload via server tanpa pernah membocorkan token ke browser.",
    code: `{
  "provider": "GitHubStorageProvider",
  "repository": "akukal/gitdrive-storage-a1b2c3",
  "visibility": "private",
  "blobSha": "e7a90f12b4...",
  "commitSha": "9c3d418"
}`,
  },
  {
    step: "03",
    title: "Indeks Metadata & Rekonsiliasi",
    subtitle: "Status baru berubah completed setelah file di GitHub dan metadata PostgreSQL sama-sama terkonfirmasi.",
    code: `{
  "dbSync": "confirmed",
  "commitSha": "9c3d418",
  "searchable": true,
  "reconcilableOnPartialFail": true,
  "status": "completed"
}`,
  },
];

type LabItem = {
  id: string;
  name: string;
  category: "Images" | "Documents" | "Video" | "Other";
  sizeMb: number;
  color: string;
};

const LAB_ITEMS: LabItem[] = [
  { id: "1", name: "bali-043.jpg", category: "Images", sizeMb: 520, color: "#2F7FC1" },
  { id: "2", name: "contract-signed.pdf", category: "Documents", sizeMb: 210, color: "#D98A2B" },
  { id: "3", name: "lecture-3.mp4", category: "Video", sizeMb: 410, color: "#C4503F" },
  { id: "4", name: "scene-final.blend", category: "Other", sizeMb: 640, color: "#8C9199" },
];

const TOTAL_QUOTA_MB = 5000;

export function PipelineAndHistoryLab() {
  const [activeStep, setActiveStep] = useState(0);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);

  const toggleDelete = (id: string) => {
    setDeletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const activeItems = LAB_ITEMS.filter((item) => !deletedIds.includes(item.id));
  const activeMb = activeItems.reduce((sum, item) => sum + item.sizeMb, 0);
  const historyMb = LAB_ITEMS.reduce((sum, item) => sum + item.sizeMb, 0);

  return (
    <section
      id="cara-kerja"
      className="relative overflow-hidden bg-[#0c1611] py-20 text-white sm:py-28"
    >
      {/* Subtle moving background aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="animate-orb-drift absolute -top-28 right-[12%] h-96 w-96 rounded-full bg-[#137A4F]/25 blur-[110px]" />
        <div
          className="animate-orb-drift absolute -bottom-28 left-[8%] h-80 w-80 rounded-full bg-[#2F7FC1]/15 blur-[110px]"
          style={{ animationDelay: "-6s" }}
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <ScrollReveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#244734] bg-[#13261c] px-3 py-1 text-[12px] font-medium text-[#6ee7b0]">
                Arsitektur & Transparansi
              </span>
              <h2 className="mt-4 text-[30px] font-semibold leading-tight tracking-[-0.02em] sm:text-[40px]">
                Cara kerja jujur, dari klik upload sampai commit di GitHub.
              </h2>
            </div>
            <p className="max-w-md text-[14.5px] leading-relaxed text-[#9fb3a7]">
              Tidak ada trik tersembunyi. Lihat bagaimana tiap file diproses dengan aman
              dan kenapa menghapus file di Git punya perilaku yang unik.
            </p>
          </div>
        </ScrollReveal>

        {/* Part 1: 3-Step Interactive Pipeline */}
        <div className="mt-12 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <ScrollReveal delayMs={60}>
            <div className="space-y-3">
              {PIPELINE_STEPS.map((item, idx) => {
                const isActive = idx === activeStep;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`w-full rounded-2xl border p-5 text-left transition-all duration-300 ${
                      isActive
                        ? "border-[#2a6b4b] bg-[#14291e] shadow-[0_12px_30px_rgba(0,0,0,0.28)]"
                        : "border-[#1d3226] bg-[#101e17]/70 hover:border-[#294c39] hover:bg-[#13241b]"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-[12px] font-semibold transition-colors ${
                          isActive
                            ? "bg-[#137A4F] text-white"
                            : "bg-[#1a3024] text-[#7ea18d]"
                        }`}
                      >
                        {item.step}
                      </span>
                      <div>
                        <h3 className="text-[16px] font-semibold text-white">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-[#9cb1a4]">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={140}>
            <div className="flex h-full flex-col justify-between rounded-3xl border border-[#223d2e] bg-[#08100c] p-6 shadow-2xl">
              <div>
                <div className="flex items-center justify-between border-b border-[#192d22] pb-3.5">
                  <div className="flex items-center gap-2 font-mono text-[12px] text-[#83a692]">
                    <GitCommitHorizontal className="h-4 w-4 text-[#34d38d]" />
                    <span>event-trace / step-{PIPELINE_STEPS[activeStep].step}</span>
                  </div>
                  <span className="rounded-full bg-[#143323] px-2.5 py-0.5 font-mono text-[11px] text-[#5ce0a3]">
                    server-verified
                  </span>
                </div>
                <pre className="mt-5 overflow-x-auto font-mono text-[13px] leading-relaxed text-[#ccead9]">
                  <code>{PIPELINE_STEPS[activeStep].code}</code>
                </pre>
              </div>

              <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-[#1d3829] bg-[#102017] px-3.5 py-2.5 text-[12.5px] text-[#9ec0ac]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34d38d]" />
                <span>
                  Jika upload ke GitHub berhasil namun penulisan database gagal, job tetap
                  dapat direkonsiliasi otomatis.
                </span>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Part 2: Interactive Storage & History Truth Lab */}
        <ScrollReveal delayMs={180}>
          <div className="mt-12 rounded-3xl border border-[#213b2d] bg-[#101e17] p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#6ee7b0]">
                  <History className="h-4 w-4" />
                  <span>Lab Interaktif: Prinsip Jujur Soal Storage</span>
                </div>
                <h3 className="mt-2 text-[22px] font-semibold text-white">
                  Kenapa menghapus file tidak mengecilkan riwayat repository?
                </h3>
                <p className="mt-1.5 max-w-2xl text-[14px] text-[#9cb1a4]">
                  Klik tombol hapus pada file di bawah untuk melihat perbedaan{" "}
                  <strong className="text-white">Tree Aktif</strong> di drivemu dengan{" "}
                  <strong className="text-white">Riwayat Commit Git</strong> yang tetap
                  tercatat di repository.
                </p>
              </div>

              {deletedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDeletedIds([])}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#2e5741] bg-[#173022] px-3.5 py-2 text-[12.5px] font-medium text-[#8ef0c0] transition-colors hover:bg-[#1e3e2c]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Pulihkan Semua File
                </button>
              )}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              {/* Interactive Bars */}
              <div className="space-y-5 rounded-2xl border border-[#1d3427] bg-[#0a140f] p-5">
                <div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-[#cde0d4]">
                      File Aktif di Drive ({activeItems.length} file)
                    </span>
                    <span className="font-mono font-semibold text-white">
                      {(activeMb / 1000).toFixed(2)} GB / 5.0 GB
                    </span>
                  </div>
                  <div className="mt-2 flex h-3.5 gap-1 overflow-hidden rounded-lg bg-[#16271e] p-0.5">
                    {activeItems.map((item) => (
                      <div
                        key={item.id}
                        title={`${item.name} (${item.sizeMb} MB)`}
                        style={{
                          width: `${(item.sizeMb / TOTAL_QUOTA_MB) * 100}%`,
                          backgroundColor: item.color,
                        }}
                        className="h-full rounded transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="flex items-center gap-1.5 text-[#cde0d4]">
                      Riwayat Repository Git
                      <AlertCircle className="h-3.5 w-3.5 text-[#f2b866]" />
                    </span>
                    <span className="font-mono font-semibold text-[#f2b866]">
                      {(historyMb / 1000).toFixed(2)} GB tetap tercatat
                    </span>
                  </div>
                  <div className="mt-2 flex h-3.5 gap-1 overflow-hidden rounded-lg bg-[#16271e] p-0.5">
                    {LAB_ITEMS.map((item) => {
                      const isDeleted = deletedIds.includes(item.id);
                      return (
                        <div
                          key={item.id}
                          style={{
                            width: `${(item.sizeMb / TOTAL_QUOTA_MB) * 100}%`,
                            backgroundColor: item.color,
                            opacity: isDeleted ? 0.45 : 1,
                          }}
                          className="h-full rounded transition-all duration-500"
                        />
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[12px] text-[#8da396]">
                    {deletedIds.length === 0
                      ? "Semua file aktif. Coba hapus satu file di sebelah kanan."
                      : `${deletedIds.length} file dihapus dari tampilan Drive, namun objek Git historisnya tetap ada di riwayat commit—sehingga tidak ada penghapusan diam-diam yang menyesatkan.`}
                  </p>
                </div>
              </div>

              {/* Interactive file toggles */}
              <div className="space-y-2">
                {LAB_ITEMS.map((item) => {
                  const isDeleted = deletedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition-all duration-200 ${
                        isDeleted
                          ? "border-[#25332b] bg-[#0d1712]/60 opacity-75"
                          : "border-[#213b2d] bg-[#14251c]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <div>
                          <p
                            className={`text-[13px] font-medium ${
                              isDeleted
                                ? "line-through text-[#788f82]"
                                : "text-white"
                            }`}
                          >
                            {item.name}
                          </p>
                          <p className="font-mono text-[11px] text-[#839a8c]">
                            {item.category} · {item.sizeMb} MB
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleDelete(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
                          isDeleted
                            ? "bg-[#1a3828] text-[#6ee7b0] hover:bg-[#224734]"
                            : "bg-[#251b1b] text-[#f59f93] hover:bg-[#362222]"
                        }`}
                      >
                        {isDeleted ? (
                          <>
                            <Upload className="h-3.5 w-3.5" />
                            Restore
                          </>
                        ) : (
                          <>
                            <Trash2 className="h-3.5 w-3.5" />
                            Hapus
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
