import { FolderGit2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AboutSection,
  CompanyProfileSections,
} from "./components/landing/CompanyProfileSections";
import { FileMarquee } from "./components/landing/FileMarquee";
import { HeroSimulator } from "./components/landing/HeroSimulator";
import { InteractiveBento } from "./components/landing/InteractiveBento";
import { Navbar } from "./components/landing/Navbar";
import { PipelineAndHistoryLab } from "./components/landing/PipelineAndHistoryLab";
import { SmoothScroll } from "./components/landing/SmoothScroll";

export const metadata: Metadata = {
  title: "GitDrive — Cloud Drive Berbasis Repository GitHub Privat",
  description:
    "Company profile GitDrive: penyimpanan cloud modern dengan kenyamanan Google Drive di atas repository privat GitHub milikmu sendiri.",
};

export default function Home() {
  return (
    <div className="min-h-screen bg-[#fafcf9] text-[#111814] selection:bg-[#137A4F] selection:text-white">
      <SmoothScroll />
      <Navbar />

      <main>
        <HeroSimulator />
        <FileMarquee />
        <AboutSection />
        <InteractiveBento />
        <PipelineAndHistoryLab />
        <CompanyProfileSections />
      </main>

      <footer className="border-t border-[#e4ede7] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-[#111814]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#137A4F] text-white">
                <FolderGit2 className="h-4 w-4" />
              </span>
              <span className="text-[16px] font-semibold tracking-tight">
                GitDrive
              </span>
            </Link>
            <p className="mt-2.5 max-w-sm text-[13.5px] leading-relaxed text-[#5c6a61]">
              Cloud file manager modern yang memanfaatkan private GitHub repository
              sebagai ruang penyimpanan milikmu sendiri.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3 text-[13.5px] font-medium text-[#47544c]">
            <a href="#tentang" className="hover:text-[#137A4F] transition-colors">
              Tentang Kami
            </a>
            <a href="#fitur" className="hover:text-[#137A4F] transition-colors">
              Keunggulan
            </a>
            <a href="#cara-kerja" className="hover:text-[#137A4F] transition-colors">
              Cara Kerja
            </a>
            <a href="#roadmap" className="hover:text-[#137A4F] transition-colors">
              Roadmap
            </a>
            <a href="#faq" className="hover:text-[#137A4F] transition-colors">
              FAQ
            </a>
            <Link href="/my-drive" className="text-[#0E5C3C] hover:underline">
              Demo My Drive
            </Link>
            <Link href="/login" className="text-[#0E5C3C] hover:underline">
              Hubungkan GitHub
            </Link>
          </div>
        </div>

        <div className="border-t border-[#eff4f1] bg-[#fafcfb]">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-4 text-[12px] text-[#6d7b73] sm:flex-row sm:items-center sm:px-6">
            <span>GitDrive · Private Repository Storage Architecture</span>
            <span className="font-mono">Next.js App Router · Static Profile</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
