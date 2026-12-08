"use client";

import {
  ArrowRight,
  ChevronDown,
  Compass,
  FolderGit2,
  GitBranch,
  HeartHandshake,
  Lock,
  Rocket,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ScrollReveal } from "./ScrollReveal";

function AnimatedNumber({
  target,
  suffix = "",
}: {
  target: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) {
      const frame = requestAnimationFrame(() => setValue(target));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  useEffect(() => {
    if (!started) return;
    const duration = 900;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [started, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
      {suffix}
    </span>
  );
}

const VALUES = [
  {
    icon: Lock,
    title: "Kepemilikan Data Mutlak",
    desc: "File tidak disandera oleh platform. Semua tersimpan di repository privat GitHub milikmu sendiri.",
  },
  {
    icon: ShieldCheck,
    title: "Jujur & Tanpa Klaim Palsu",
    desc: "Kami tidak menjanjikan storage unlimited. Kuota, batas 50 MB, dan jejak commit Git dijelaskan apa adanya.",
  },
  {
    icon: HeartHandshake,
    title: "Tenang & Utilitarian",
    desc: "Desain bersih yang menomorsatukan filemu—bukan popup iklan upgrade atau menu yang berisik.",
  },
];

const ROADMAP_PHASES = [
  {
    id: "mvp",
    label: "Fase 1 · MVP Inti",
    status: "Sedang Dibangun",
    headline: "Fondasi cloud drive privat yang aman & cepat.",
    items: [
      "Registrasi email/password + GitHub OAuth dengan sesi server-side",
      "Auto-provisioning private repo gitdrive-storage-* via GitHub App",
      "Manajemen folder bersarang, upload hingga target 50 MB, & unduhan terautentikasi",
      "Filter ekstensi dinamis sesuai isi drive & indeks metadata PostgreSQL",
    ],
  },
  {
    id: "p1",
    label: "Fase 2 · Produktivitas",
    status: "Berikutnya",
    headline: "Kolaborasi ringan & preview file langsung di browser.",
    items: [
      "Share link berbatas waktu dengan token terenkripsi (bisa dicabut kapan saja)",
      "Preview aman untuk gambar & PDF tanpa mengeksekusi skrip berbahaya",
      "Starred files, folder Trash dengan retensi jelas, & rekonsiliasi kuota",
      "Pindah file/folder antar direktori secara instan",
    ],
  },
  {
    id: "p2",
    label: "Fase 3 · Skala Terbuka",
    status: "Visi Jangka Panjang",
    headline: "Bebas memilih backend storage sesuai kebutuhanmu.",
    items: [
      "Dukungan Cloudflare R2 via kontrak StorageProvider yang sudah siap",
      "Migrasi mulus antar backend tanpa mengubah struktur folder pengguna",
      "Tooling audit & kesehatan job upload untuk keandalan tingkat produksi",
    ],
  },
];

const FAQS = [
  {
    q: "Apakah GitDrive akan meminta password atau Personal Access Token GitHub saya?",
    a: "Tidak pernah. GitDrive menggunakan GitHub App resmi dengan cakupan izin yang jelas dan terpisah dari login akun. Token instalasi dikelola dan dienkripsi di server, tidak pernah dikirim ke browser.",
  },
  {
    q: "Apakah ruang penyimpanan di GitHub lewat GitDrive bersifat unlimited?",
    a: "Tidak. Kami jujur sejak awal bahwa GitHub memiliki batas kuota dan ukuran objek Git. GitDrive menerapkan kuota per pengguna serta target maksimal 50 MB per file agar tetap stabil dan patuh pada batasan API GitHub.",
  },
  {
    q: "Apa yang terjadi dengan file saya kalau saya memutus koneksi GitHub?",
    a: "File dan repository privatmu tetap utuh di akun GitHub milikmu. Memutus koneksi tidak pernah diam-diam menghapus repo atau filemu—kamu selalu pegang kendali penuh.",
  },
  {
    q: "Kenapa menghapus file di drive tidak langsung mengecilkan riwayat repo?",
    a: "Karena GitDrive menggunakan Git sebagai backend. Menghapus file akan membuat commit baru yang menghapus file dari tree aktif, namun commit historisnya tetap tersimpan di riwayat Git kecuali repo di-prune secara eksplisit.",
  },
];

export function CompanyProfileSections() {
  const [activePhase, setActivePhase] = useState("mvp");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const currentPhase =
    ROADMAP_PHASES.find((p) => p.id === activePhase) ?? ROADMAP_PHASES[0];

  return (
    <>
      {/* Tentang Kami / Company Profile Story */}
      <section id="tentang" className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <ScrollReveal>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#e6f2eb] px-3 py-1 text-[12px] font-semibold text-[#0E5C3C]">
                <Compass className="h-3.5 w-3.5" />
                Profil Perusahaan & Misi
              </span>
              <h2 className="mt-4 text-[30px] font-semibold leading-tight tracking-[-0.02em] text-[#101813] sm:text-[40px]">
                Lahir dari rasa jengah terhadap cloud yang mengunci datamu sendiri.
              </h2>
              <p className="mt-4 text-[16px] leading-relaxed text-[#4f5d54]">
                <strong className="font-semibold text-[#111814]">GitDrive</strong>{" "}
                dibangun dengan keyakinan sederhana: antarmuka penyimpanan cloud modern
                seharusnya ramah seperti Google Drive, namun infrastrukturnya tidak
                perlu memonopoli datamu.
              </p>
              <p className="mt-3 text-[15.5px] leading-relaxed text-[#55645b]">
                Dengan memadukan Next.js, indeks metadata PostgreSQL, dan repository
                privat GitHub milik tiap pengguna, kami menciptakan ruang kerja file
                yang ringan, cepat dicari, dan 100% berada di bawah kendali pemiliknya.
              </p>

              {/* Animated Metrics */}
              <div className="mt-8 grid grid-cols-3 gap-4 rounded-2xl border border-[#dce8e0] bg-[#f7faf8] p-5">
                <div>
                  <p className="text-[28px] font-semibold text-[#137A4F] sm:text-[34px]">
                    <AnimatedNumber target={100} suffix="%" />
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-[#56655c]">
                    Repo privat milikmu
                  </p>
                </div>
                <div className="border-x border-[#dce8e0] px-3">
                  <p className="text-[28px] font-semibold text-[#111814] sm:text-[34px]">
                    <AnimatedNumber target={50} suffix=" MB" />
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-[#56655c]">
                    Target maks. per file
                  </p>
                </div>
                <div className="pl-2">
                  <p className="text-[28px] font-semibold text-[#111814] sm:text-[34px]">
                    <AnimatedNumber target={0} />
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-[#56655c]">
                    Vendor lock-in
                  </p>
                </div>
              </div>
            </ScrollReveal>

            <div className="space-y-4">
              {VALUES.map((val, index) => {
                const Icon = val.icon;
                return (
                  <ScrollReveal key={val.title} delayMs={index * 90} direction="left">
                    <div className="group flex items-start gap-4 rounded-2xl border border-[#dce8e0] bg-white p-5 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#137A4F]/50 hover:shadow-md">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e6f2eb] text-[#137A4F] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-[16.5px] font-semibold text-[#111814]">
                          {val.title}
                        </h3>
                        <p className="mt-1 text-[14px] leading-relaxed text-[#55645b]">
                          {val.desc}
                        </p>
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Roadmap */}
      <section
        id="roadmap"
        className="border-y border-[#e6efe9] bg-[#f6faf7] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <ScrollReveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#d6e5dc] px-3 py-1 text-[12px] font-semibold text-[#0E5C3C]">
                  <Rocket className="h-3.5 w-3.5" />
                  Peta Jalan Produk
                </span>
                <h2 className="mt-3 text-[28px] font-semibold tracking-[-0.02em] text-[#101813] sm:text-[36px]">
                  Ke mana GitDrive melangkah berikutnya.
                </h2>
              </div>

              <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#d9e7de] bg-white p-1.5">
                {ROADMAP_PHASES.map((phase) => {
                  const active = phase.id === activePhase;
                  return (
                    <button
                      key={phase.id}
                      type="button"
                      onClick={() => setActivePhase(phase.id)}
                      className={`rounded-xl px-3.5 py-2 text-[13px] font-medium transition-all duration-200 ${
                        active
                          ? "bg-[#137A4F] text-white shadow-xs"
                          : "text-[#526057] hover:bg-[#f2f7f4] hover:text-[#111814]"
                      }`}
                    >
                      {phase.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={90}>
            <div className="mt-8 rounded-3xl border border-[#d8e6dd] bg-white p-6 sm:p-8 shadow-[0_12px_36px_rgba(16,32,22,0.05)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf3ef] pb-4">
                <h3 className="text-[20px] font-semibold text-[#111814]">
                  {currentPhase.headline}
                </h3>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f2eb] px-3 py-1 text-[12px] font-semibold text-[#0E5C3C]">
                  <GitBranch className="h-3.5 w-3.5" />
                  {currentPhase.status}
                </span>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {currentPhase.items.map((item, idx) => (
                  <div
                    key={item}
                    className="flex items-start gap-3 rounded-2xl border border-[#e9f0eb] bg-[#fafcfb] p-4 transition-colors hover:border-[#bfd8c9] hover:bg-white"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e6f2eb] font-mono text-[11px] font-semibold text-[#0E5C3C]">
                      0{idx + 1}
                    </span>
                    <p className="text-[14px] leading-relaxed text-[#39453e]">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Interactive FAQ */}
      <section id="faq" className="py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <ScrollReveal>
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f2eb] px-3 py-1 text-[12px] font-semibold text-[#0E5C3C]">
                Tanya Jawab
              </span>
              <h2 className="mt-3 text-[28px] font-semibold tracking-[-0.02em] text-[#101813] sm:text-[36px]">
                Pertanyaan yang paling sering ditanyakan.
              </h2>
            </div>
          </ScrollReveal>

          <div className="mt-10 space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <ScrollReveal key={faq.q} delayMs={idx * 60}>
                  <div
                    className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                      isOpen
                        ? "border-[#bfd8c9] bg-[#f8fbf9] shadow-sm"
                        : "border-[#e2ebe5] bg-white hover:border-[#c8ddd0]"
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="text-[15.5px] font-semibold text-[#111814]">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#137A4F] transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <div
                      className={`grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="px-5 pb-5 text-[14.5px] leading-relaxed text-[#526057]">
                          {faq.a}
                        </p>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-4 pb-20 sm:px-6">
        <ScrollReveal>
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-[#0f2419] px-6 py-14 text-white shadow-[0_24px_64px_rgba(10,30,19,0.2)] sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <div className="animate-orb-drift absolute -top-24 -right-12 h-72 w-72 rounded-full bg-[#1d9b66]/35 blur-3xl" />
              <div
                className="animate-orb-drift absolute -bottom-24 -left-12 h-72 w-72 rounded-full bg-[#2F7FC1]/20 blur-3xl"
                style={{ animationDelay: "-4s" }}
              />
            </div>

            <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#2a5941] bg-[#163626] px-3 py-1 text-[12px] font-medium text-[#82f0bd]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Siap mencobanya sendiri?
                </div>
                <h2 className="mt-4 text-[28px] font-semibold leading-tight tracking-[-0.02em] sm:text-[38px]">
                  Bikin repository GitHub-mu bekerja sebagai cloud drive pribadimu.
                </h2>
                <p className="mt-3 text-[15.5px] text-[#b4c8bc]">
                  Jelajahi tampilan workspace interaktif atau langsung hubungkan akun
                  GitHub untuk menyiapkan repo privat pertamamu.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/login"
                  className="group inline-flex items-center gap-2 rounded-xl bg-[#199963] px-5.5 py-3.5 text-[15px] font-medium text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1fa86e]"
                >
                  Hubungkan GitHub
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/my-drive"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#34644b] bg-[#132c1f] px-5 py-3.5 text-[15px] font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1a3a2a]"
                >
                  <FolderGit2 className="h-4 w-4 text-[#74ebb5]" />
                  Buka My Drive
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </>
  );
}
