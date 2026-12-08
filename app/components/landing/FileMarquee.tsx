"use client";

import { useState } from "react";

const rowOne = [
  { ext: ".pdf", label: "Dokumen Kontrak", color: "#D98A2B" },
  { ext: ".blend", label: "Scene 3D", color: "#8A63B8" },
  { ext: ".jpg", label: "Foto Liburan", color: "#2F7FC1" },
  { ext: ".mp4", label: "Rekaman Kuliah", color: "#C4503F" },
  { ext: ".xlsx", label: "Laporan Q3", color: "#137A4F" },
  { ext: ".glb", label: "Aset 3D Web", color: "#8C9199" },
  { ext: ".psd", label: "Desain Layer", color: "#2F7FC1" },
  { ext: ".md", label: "Catatan Proyek", color: "#137A4F" },
];

const rowTwo = [
  { ext: "gitdrive-storage-*", label: "Repo Privat Otomatis", color: "#137A4F" },
  { ext: "blobSha", label: "Integritas Konten", color: "#2F7FC1" },
  { ext: "commitSha", label: "Riwayat Versi", color: "#8A63B8" },
  { ext: "OAuth + App", label: "Akses Terpisah & Aman", color: "#D98A2B" },
  { ext: "PostgreSQL", label: "Pencarian Kilat", color: "#2F7FC1" },
  { ext: "StorageProvider", label: "Arsitektur Modular", color: "#137A4F" },
  { ext: "50 MB target", label: "Upload Tervalidasi", color: "#C4503F" },
];

export function FileMarquee() {
  const [activeNote, setActiveNote] = useState<string>(
    "Arahkan kursor untuk menjeda, atau klik chip mana saja untuk melihat perannya di GitDrive.",
  );

  return (
    <section
      aria-label="Ekosistem format dan teknologi GitDrive"
      className="relative border-y border-[#e7efe9] bg-[#f6faf7] py-6 overflow-hidden"
    >
      <div className="marquee-group space-y-3">
        {/* Row 1 */}
        <div className="relative flex overflow-hidden">
          <div className="animate-marquee-left flex shrink-0 items-center gap-3 pr-3">
            {[...rowOne, ...rowOne].map((item, index) => (
              <button
                key={`r1-${item.ext}-${index}`}
                type="button"
                onClick={() =>
                  setActiveNote(
                    `${item.ext} — ${item.label}. Langsung terindeks di daftar ekstensi drivemu tanpa kategori kaku.`,
                  )
                }
                className="inline-flex items-center gap-2.5 rounded-full border border-[#dce8e0] bg-white px-4 py-2 text-[13px] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#137A4F] hover:shadow-sm"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <code className="font-mono font-semibold text-[#111814]">
                  {item.ext}
                </code>
                <span className="text-[#5e6d64]">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Row 2 */}
        <div className="relative flex overflow-hidden">
          <div className="animate-marquee-right flex shrink-0 items-center gap-3 pr-3">
            {[...rowTwo, ...rowTwo].map((item, index) => (
              <button
                key={`r2-${item.ext}-${index}`}
                type="button"
                onClick={() =>
                  setActiveNote(
                    `${item.ext} — ${item.label} menjadi fondasi teknis bagaimana GitDrive menjaga kecepatan dan kepemilikan datamu.`,
                  )
                }
                className="inline-flex items-center gap-2.5 rounded-full border border-[#dce8e0] bg-[#fcfefd] px-4 py-2 text-[13px] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#137A4F] hover:bg-white hover:shadow-sm"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <code className="font-mono text-[12px] font-medium text-[#0E5C3C]">
                  {item.ext}
                </code>
                <span className="text-[#5e6d64]">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Edge fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#f6faf7] to-transparent sm:w-28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#f6faf7] to-transparent sm:w-28"
      />

      <p className="mx-auto mt-4 max-w-2xl px-4 text-center text-[12.5px] text-[#55645b]">
        {activeNote}
      </p>
    </section>
  );
}
