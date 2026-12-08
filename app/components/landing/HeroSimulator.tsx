"use client";

import {
  ArrowRight,
  Box,
  CheckCircle2,
  FileText,
  FolderGit2,
  GitBranch,
  GitCommitHorizontal,
  Image as ImageIcon,
  Lock,
  Play,
  Presentation,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type SampleFile = {
  id: string;
  name: string;
  ext: string;
  size: string;
  folder: string;
  sha: string;
  color: string;
  badgeBg: string;
  kind: "doc" | "3d" | "img" | "deck";
};

const SAMPLE_FILES: SampleFile[] = [
  {
    id: "pdf",
    name: "kontrak-klien.pdf",
    ext: ".pdf",
    size: "2.4 MB",
    folder: "Legal",
    sha: "8f3a19c",
    color: "#D98A2B",
    badgeBg: "#FEF3E2",
    kind: "doc",
  },
  {
    id: "blend",
    name: "scene-final.blend",
    ext: ".blend",
    size: "38.2 MB",
    folder: "3D models",
    sha: "c4d20e1",
    color: "#8A63B8",
    badgeBg: "#F3ECFA",
    kind: "3d",
  },
  {
    id: "png",
    name: "brand-shot.png",
    ext: ".png",
    size: "4.8 MB",
    folder: "Assets",
    sha: "a19b774",
    color: "#2F7FC1",
    badgeBg: "#E8F3FC",
    kind: "img",
  },
  {
    id: "pptx",
    name: "pitch-q4.pptx",
    ext: ".pptx",
    size: "11.6 MB",
    folder: "Presentasi",
    sha: "5e01f8a",
    color: "#C4503F",
    badgeBg: "#FCECE9",
    kind: "deck",
  },
];

const INITIAL_COMMITS = [
  {
    sha: "7d4b22a",
    message: "upload: bali-043.jpg → /Photos 2026",
    time: "2 mnt lalu",
  },
  {
    sha: "3e91c08",
    message: "mkdir: /Invoices 2026",
    time: "14 mnt lalu",
  },
];

const ROTATING_PHRASES = [
  "milikmu sepenuhnya.",
  "tercatat rapi di Git.",
  "tanpa langganan paksa.",
];

function SampleIcon({ kind, color }: { kind: SampleFile["kind"]; color: string }) {
  const props = { className: "h-4 w-4", style: { color } };
  switch (kind) {
    case "doc":
      return <FileText {...props} />;
    case "3d":
      return <Box {...props} />;
    case "img":
      return <ImageIcon {...props} />;
    case "deck":
      return <Presentation {...props} />;
  }
}

export function HeroSimulator() {
  const [selectedId, setSelectedId] = useState<string>("pdf");
  const [syncPhase, setSyncPhase] = useState<"idle" | "validating" | "committing" | "done">("idle");
  const [commits, setCommits] = useState(INITIAL_COMMITS);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [phraseVisible, setPhraseVisible] = useState(true);

  const selectedFile =
    SAMPLE_FILES.find((item) => item.id === selectedId) ?? SAMPLE_FILES[0];

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseVisible(false);
      setTimeout(() => {
        setPhraseIndex((prev) => (prev + 1) % ROTATING_PHRASES.length);
        setPhraseVisible(true);
      }, 240);
    }, 3400);

    return () => clearInterval(interval);
  }, []);

  const triggerSync = (fileToSync: SampleFile = selectedFile) => {
    if (syncPhase === "validating" || syncPhase === "committing") return;
    setSyncPhase("validating");

    setTimeout(() => {
      setSyncPhase("committing");
    }, 650);

    setTimeout(() => {
      setSyncPhase("done");
      setCommits((prev) => {
        const nextEntry = {
          sha: fileToSync.sha,
          message: `upload: ${fileToSync.name} → /${fileToSync.folder}`,
          time: "Baru saja",
        };
        const withoutDup = prev.filter((item) => item.sha !== fileToSync.sha);
        return [nextEntry, ...withoutDup].slice(0, 3);
      });
    }, 1500);
  };

  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
      {/* Ambient moving orbs & subtle grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-[0.45]"
          style={{
            backgroundImage:
              "radial-gradient(#c6dcd0 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            maskImage:
              "radial-gradient(ellipse 80% 70% at 50% 35%, #000 45%, transparent 100%)",
          }}
        />
        <div className="animate-orb-drift absolute -top-24 left-[8%] h-80 w-80 rounded-full bg-[#137A4F]/12 blur-3xl" />
        <div
          className="animate-orb-drift absolute top-28 right-[5%] h-96 w-96 rounded-full bg-[#68c79b]/18 blur-3xl"
          style={{ animationDelay: "-5s" }}
        />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-10">
          {/* Left Copywriting */}
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#cce2d5] bg-[#f1f8f4] px-3.5 py-1.5 text-[13px] font-medium text-[#0e5c3c] shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#137A4F]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#137A4F]" />
              </span>
              Cloud Drive di Atas Repository GitHub Privat
            </div>

            <h1 className="mt-6 text-[38px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#101813] sm:text-[52px]">
              Simpan file layaknya drive, tapi datanya{" "}
              <span
                className={`inline-block text-[#137A4F] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  phraseVisible
                    ? "opacity-100 translate-y-0 blur-0"
                    : "opacity-0 translate-y-2 blur-[2px]"
                }`}
              >
                {ROTATING_PHRASES[phraseIndex]}
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-[#4b5850] sm:text-[18px]">
              GitDrive mengubah repository privat GitHub menjadi ruang penyimpanan
              cloud yang rapi dan ringan. Kamu dapat pengalaman seperti Google Drive,
              sementara setiap folder dan riwayat versi tetap aman di akunmu sendiri.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/login"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#137A4F] px-5.5 py-3.5 text-[15px] font-medium text-white shadow-[0_10px_24px_rgba(19,122,79,0.28)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-[#0E5C3C] hover:shadow-[0_14px_30px_rgba(19,122,79,0.34)] active:translate-y-0"
              >
                Hubungkan GitHub Sekarang
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/my-drive"
                className="group inline-flex items-center gap-2 rounded-xl border border-[#d5e2da] bg-white px-5 py-3.5 text-[15px] font-medium text-[#16201a] shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#137A4F]/50 hover:bg-[#f4f9f6]"
              >
                <Play className="h-4 w-4 fill-[#137A4F] text-[#137A4F] transition-transform duration-300 group-hover:scale-110" />
                Intip Demo Workspace
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#e5ede8] pt-6 text-[13px] text-[#55635a]">
              <span className="inline-flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#137A4F]" />
                Repo privat otomatis
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#137A4F]" />
                Otorisasi GitHub App resmi
              </span>
              <span className="inline-flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-[#137A4F]" />
                Bebas vendor lock-in
              </span>
            </div>
          </div>

          {/* Right Interactive Floating Playground */}
          <div className="relative mx-auto w-full max-w-[520px] lg:max-w-none">
            {/* Floating ambient satellite cards */}
            <div className="animate-float-slow pointer-events-none absolute -top-5 -right-2 z-20 hidden sm:flex items-center gap-2.5 rounded-2xl border border-[#d5e6dc] bg-white/95 px-3.5 py-2.5 shadow-[0_14px_32px_rgba(16,32,22,0.1)] backdrop-blur-md">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e6f2eb] text-[#137A4F]">
                <GitCommitHorizontal className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[12px] font-semibold text-[#111814]">
                  Auto-Provisioned
                </p>
                <p className="font-mono text-[11px] text-[#5a6960]">
                  gitdrive-storage-a1b2c3
                </p>
              </div>
            </div>

            <div className="animate-float-reverse pointer-events-none absolute -bottom-5 -left-3 z-20 hidden sm:flex items-center gap-2 rounded-2xl border border-[#d5e6dc] bg-white/95 px-3.5 py-2 shadow-[0_14px_32px_rgba(16,32,22,0.1)] backdrop-blur-md">
              <span className="h-2.5 w-2.5 rounded-full bg-[#137A4F]" />
              <span className="text-[12px] font-medium text-[#1f2c24]">
                Target Upload
              </span>
              <span className="rounded-md bg-[#f1f6f3] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#0E5C3C]">
                50 MB / file
              </span>
            </div>

            {/* Main Interactive Simulator Card */}
            <div className="relative rounded-3xl border border-[#d8e6dd] bg-white/95 p-5 shadow-[0_24px_64px_rgba(14,42,27,0.1)] backdrop-blur-md sm:p-6">
              {/* Top window chrome */}
              <div className="flex items-center justify-between border-b border-[#edf2ef] pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#e2e8e4]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#e2e8e4]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#137A4F]" />
                  <span className="ml-1.5 font-mono text-[12px] text-[#64736a]">
                    simulator://push-to-github
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f2eb] px-2.5 py-1 text-[11px] font-semibold text-[#0E5C3C]">
                  <Sparkles className="h-3 w-3" />
                  Interaktif
                </span>
              </div>

              {/* Step 1: Pick a file */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-[12px] font-medium text-[#5c6b62]">
                  <span>1. Pilih file yang mau diuji coba:</span>
                  <span className="font-mono text-[#137A4F]">
                    /{selectedFile.folder}
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {SAMPLE_FILES.map((file) => {
                    const active = file.id === selectedFile.id;
                    return (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(file.id);
                          triggerSync(file);
                        }}
                        className={`group flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all duration-200 ${
                          active
                            ? "border-[#137A4F] bg-[#f2f9f5] shadow-xs"
                            : "border-[#e7eeea] bg-[#fafcfb] hover:border-[#bfd8c9] hover:bg-white"
                        }`}
                      >
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-105"
                          style={{ backgroundColor: file.badgeBg }}
                        >
                          <SampleIcon kind={file.kind} color={file.color} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12.5px] font-medium text-[#141d18]">
                            {file.name}
                          </span>
                          <span className="block font-mono text-[11px] text-[#6a7870]">
                            {file.size}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Animated Pipeline Visual */}
              <div className="mt-5 rounded-2xl border border-[#e6efe9] bg-[#f7faf8] p-4">
                <div className="relative flex items-center justify-between gap-2">
                  {/* Node A */}
                  <div className="z-10 flex flex-col items-center gap-1.5">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-300 ${
                        syncPhase === "validating"
                          ? "scale-110 border-[#137A4F] bg-[#137A4F] text-white shadow-md shadow-[#137A4F]/25"
                          : "border-[#d4e3da] bg-white text-[#137A4F]"
                      }`}
                    >
                      <UploadCloud className="h-4.5 w-4.5" />
                    </div>
                    <span className="text-[11px] font-medium text-[#47544c]">
                      Drive UI
                    </span>
                  </div>

                  {/* Animated Connector Line 1 */}
                  <div className="relative flex-1 h-6 flex items-center">
                    <svg
                      className="w-full h-2 overflow-visible"
                      viewBox="0 0 100 8"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <line
                        x1="0"
                        y1="4"
                        x2="100"
                        y2="4"
                        stroke="#cde0d4"
                        strokeWidth="2"
                      />
                      <line
                        x1="0"
                        y1="4"
                        x2="100"
                        y2="4"
                        stroke="#137A4F"
                        strokeWidth="2"
                        className="animate-dash-flow"
                      />
                    </svg>
                    {(syncPhase === "validating" || syncPhase === "committing") && (
                      <span className="animate-packet-slide absolute top-1/2 h-2.5 w-2.5 rounded-full bg-[#137A4F] shadow-[0_0_10px_#137A4F]" />
                    )}
                  </div>

                  {/* Node B */}
                  <div className="z-10 flex flex-col items-center gap-1.5">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-300 ${
                        syncPhase === "committing"
                          ? "scale-110 border-[#137A4F] bg-[#137A4F] text-white shadow-md shadow-[#137A4F]/25"
                          : "border-[#d4e3da] bg-white text-[#137A4F]"
                      }`}
                    >
                      <RefreshCw
                        className={`h-4.5 w-4.5 ${
                          syncPhase === "validating" || syncPhase === "committing"
                            ? "animate-spin"
                            : ""
                        }`}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-[#47544c]">
                      Edge API
                    </span>
                  </div>

                  {/* Animated Connector Line 2 */}
                  <div className="relative flex-1 h-6 flex items-center">
                    <svg
                      className="w-full h-2 overflow-visible"
                      viewBox="0 0 100 8"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <line
                        x1="0"
                        y1="4"
                        x2="100"
                        y2="4"
                        stroke="#cde0d4"
                        strokeWidth="2"
                      />
                      <line
                        x1="0"
                        y1="4"
                        x2="100"
                        y2="4"
                        stroke="#137A4F"
                        strokeWidth="2"
                        className="animate-dash-flow"
                      />
                    </svg>
                  </div>

                  {/* Node C */}
                  <div className="z-10 flex flex-col items-center gap-1.5">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-300 ${
                        syncPhase === "done"
                          ? "scale-110 border-[#137A4F] bg-[#e6f2eb] text-[#0E5C3C] shadow-md shadow-[#137A4F]/20"
                          : "border-[#d4e3da] bg-white text-[#111814]"
                      }`}
                    >
                      {syncPhase === "done" ? (
                        <CheckCircle2 className="h-4.5 w-4.5 text-[#137A4F]" />
                      ) : (
                        <FolderGit2 className="h-4.5 w-4.5" />
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-[#47544c]">
                      Private Repo
                    </span>
                  </div>
                </div>

                {/* Live status bar + button */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e3ece6] pt-3">
                  <div className="text-[12px]">
                    {syncPhase === "idle" && (
                      <span className="text-[#5a6960]">
                        Siap commit{" "}
                        <code className="font-mono text-[#0E5C3C]">
                          {selectedFile.name}
                        </code>
                      </span>
                    )}
                    {syncPhase === "validating" && (
                      <span className="font-medium text-[#0E5C3C]">
                        Memvalidasi path & kuota...
                      </span>
                    )}
                    {syncPhase === "committing" && (
                      <span className="font-medium text-[#0E5C3C]">
                        Menulis Git blob & tree commit...
                      </span>
                    )}
                    {syncPhase === "done" && (
                      <span className="font-medium text-[#0E5C3C]">
                        Tersimpan! SHA{" "}
                        <code className="font-mono">{selectedFile.sha}</code>
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => triggerSync(selectedFile)}
                    disabled={
                      syncPhase === "validating" || syncPhase === "committing"
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#137A4F] px-3 py-1.5 text-[12px] font-medium text-white transition-all hover:bg-[#0E5C3C] disabled:opacity-60"
                  >
                    <UploadCloud className="h-3.5 w-3.5" />
                    {syncPhase === "validating" || syncPhase === "committing"
                      ? "Mengirim..."
                      : "Simulasi Push"}
                  </button>
                </div>
              </div>

              {/* Mini Commit Feed */}
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#6e7d74]">
                  <span>Riwayat Repo Privat Terbaru</span>
                  <span className="font-mono lowercase text-[#137A4F]">
                    branch: main
                  </span>
                </div>
                <div className="space-y-1.5">
                  {commits.map((commit, idx) => (
                    <div
                      key={`${commit.sha}-${idx}`}
                      className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[12px] transition-all duration-300 ${
                        idx === 0 && syncPhase === "done"
                          ? "border border-[#bfdccb] bg-[#edf7f1]"
                          : "border border-transparent bg-[#f7f9f8]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <code className="shrink-0 rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#0E5C3C] border border-[#dce8e0]">
                          {commit.sha}
                        </code>
                        <span className="truncate text-[#223028]">
                          {commit.message}
                        </span>
                      </div>
                      <span className="shrink-0 text-[11px] text-[#6d7b73]">
                        {commit.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
