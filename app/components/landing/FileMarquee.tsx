"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./FileMarquee.module.css";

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

function useSmoothMarquee(
  trackRef: React.RefObject<HTMLDivElement | null>,
  setRef: React.RefObject<HTMLDivElement | null>,
  direction: -1 | 1,
  baseSpeedPxPerSec: number,
  isPaused: boolean,
  isHovered: boolean,
) {
  const offsetRef = useRef(0);
  const currentSpeedRef = useRef(baseSpeedPxPerSec);
  const initializedRef = useRef(false);
  const targetSpeed = isPaused || isHovered ? 0 : baseSpeedPxPerSec;
  const targetSpeedRef = useRef(targetSpeed);

  useEffect(() => {
    targetSpeedRef.current = targetSpeed;
  }, [targetSpeed]);

  useEffect(() => {
    let frameId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const setWidth = setRef.current?.offsetWidth ?? 0;
      const trackEl = trackRef.current;

      if (setWidth > 0 && trackEl) {
        if (!initializedRef.current) {
          offsetRef.current = direction === 1 ? -setWidth : 0;
          initializedRef.current = true;
        }

        // Smooth velocity easing on hover/pause instead of abrupt stop
        const ease = 1 - Math.exp(-8 * dt);
        currentSpeedRef.current +=
          (targetSpeedRef.current - currentSpeedRef.current) * ease;

        offsetRef.current += direction * currentSpeedRef.current * dt;

        if (direction === -1 && offsetRef.current <= -setWidth) {
          offsetRef.current += setWidth;
        } else if (direction === 1 && offsetRef.current >= 0) {
          offsetRef.current -= setWidth;
        }

        trackEl.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`;
      }

      frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [trackRef, setRef, direction]);
}

export function FileMarquee() {
  const [selectedExt, setSelectedExt] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [row1Hovered, setRow1Hovered] = useState(false);
  const [row2Hovered, setRow2Hovered] = useState(false);
  const [activeNote, setActiveNote] = useState<string>(
    "Arahkan kursor ke baris untuk memperlambat hingga berhenti halus, atau klik chip mana saja.",
  );

  const row1TrackRef = useRef<HTMLDivElement>(null);
  const row1SetRef = useRef<HTMLDivElement>(null);
  const row2TrackRef = useRef<HTMLDivElement>(null);
  const row2SetRef = useRef<HTMLDivElement>(null);

  useSmoothMarquee(row1TrackRef, row1SetRef, -1, 52, isPaused, row1Hovered);
  useSmoothMarquee(row2TrackRef, row2SetRef, 1, 44, isPaused, row2Hovered);

  const handleSelect = (
    ext: string,
    label: string,
    rowType: "format" | "tech",
  ) => {
    setSelectedExt(ext);
    setActiveNote(
      rowType === "format"
        ? `${ext} — ${label}. Langsung terindeks di daftar ekstensi drivemu tanpa kategori kaku.`
        : `${ext} — ${label} menjadi fondasi teknis bagaimana GitDrive menjaga kecepatan dan kepemilikan datamu.`,
    );
  };

  return (
    <section
      aria-label="Ekosistem format dan teknologi GitDrive"
      className="relative overflow-hidden border-y border-[#e7efe9] bg-[#f6faf7] py-6"
    >
      <div className="space-y-3">
        {/* Row 1 */}
        <div
          className={styles.viewport}
          onMouseEnter={() => setRow1Hovered(true)}
          onMouseLeave={() => setRow1Hovered(false)}
        >
          <div ref={row1TrackRef} className={styles.track}>
            {[0, 1].map((copyIdx) => (
              <div
                key={`r1-set-${copyIdx}`}
                ref={copyIdx === 0 ? row1SetRef : undefined}
                aria-hidden={copyIdx === 1}
                className={styles.trackSet}
              >
                {[...rowOne, ...rowOne].map((item, index) => {
                  const isSelected = selectedExt === item.ext;
                  return (
                    <button
                      key={`r1-${copyIdx}-${item.ext}-${index}`}
                      type="button"
                      tabIndex={copyIdx === 1 ? -1 : undefined}
                      onClick={() => handleSelect(item.ext, item.label, "format")}
                      className={`inline-flex shrink-0 items-center gap-2.5 rounded-full border px-4 py-2 text-[13px] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                        isSelected
                          ? "border-[#137A4F] bg-[#e6f2eb] shadow-xs"
                          : "border-[#dce8e0] bg-white shadow-2xs hover:border-[#137A4F]"
                      }`}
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
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Row 2 */}
        <div
          className={styles.viewport}
          onMouseEnter={() => setRow2Hovered(true)}
          onMouseLeave={() => setRow2Hovered(false)}
        >
          <div ref={row2TrackRef} className={styles.track}>
            {[0, 1].map((copyIdx) => (
              <div
                key={`r2-set-${copyIdx}`}
                ref={copyIdx === 0 ? row2SetRef : undefined}
                aria-hidden={copyIdx === 1}
                className={styles.trackSet}
              >
                {[...rowTwo, ...rowTwo].map((item, index) => {
                  const isSelected = selectedExt === item.ext;
                  return (
                    <button
                      key={`r2-${copyIdx}-${item.ext}-${index}`}
                      type="button"
                      tabIndex={copyIdx === 1 ? -1 : undefined}
                      onClick={() => handleSelect(item.ext, item.label, "tech")}
                      className={`inline-flex shrink-0 items-center gap-2.5 rounded-full border px-4 py-2 text-[13px] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                        isSelected
                          ? "border-[#137A4F] bg-[#e6f2eb] shadow-xs"
                          : "border-[#dce8e0] bg-[#fcfefd] hover:border-[#137A4F] hover:bg-white"
                      }`}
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
                  );
                })}
              </div>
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

      <div className="relative z-10 mx-auto mt-4 flex max-w-3xl flex-wrap items-center justify-center gap-3 px-4">
        <p className="text-center text-[12.5px] text-[#55645b]">{activeNote}</p>
        <button
          type="button"
          onClick={() => setIsPaused((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#d6e4db] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#0E5C3C] transition-colors hover:border-[#137A4F] hover:bg-[#e6f2eb]"
        >
          {isPaused ? (
            <>
              <Play className="h-3 w-3 fill-current" />
              Putar
            </>
          ) : (
            <>
              <Pause className="h-3 w-3" />
              Jeda
            </>
          )}
        </button>
      </div>
    </section>
  );
}
