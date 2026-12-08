"use client";

import { ArrowUpRight, FolderGit2, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const navLinks = [
  { label: "Tentang", href: "#tentang" },
  { label: "Keunggulan", href: "#fitur" },
  { label: "Cara Kerja", href: "#cara-kerja" },
  { label: "Roadmap", href: "#roadmap" },
  { label: "FAQ", href: "#faq" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-6 sm:pt-4 pointer-events-none">
      <div
        className={`mx-auto flex items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-auto ${
          scrolled
            ? "max-w-5xl rounded-2xl border border-[#dce8e0]/90 bg-white/85 px-4 py-2.5 shadow-[0_12px_36px_rgba(12,26,18,0.08)] backdrop-blur-xl"
            : "max-w-6xl rounded-2xl border border-transparent bg-transparent px-2 py-2"
        }`}
      >
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-[#111814] focus-visible:outline-2 focus-visible:outline-[#137A4F] focus-visible:outline-offset-4 rounded-lg"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#137A4F] text-white shadow-sm shadow-[#137A4F]/25 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
            <FolderGit2 className="h-4.5 w-4.5" strokeWidth={1.8} />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[17px] font-semibold tracking-tight">
              GitDrive
            </span>
            <span className="text-[10px] font-mono text-[#137A4F] tracking-tight">
              repo-backed cloud
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-1 rounded-full bg-[#f3f6f4]/80 p-1 border border-[#e6ede8]"
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[#47544c] transition-all duration-200 hover:bg-white hover:text-[#111814] hover:shadow-xs"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <Link
            href="/my-drive"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6e4db] bg-white/90 px-3.5 py-2 text-[13px] font-medium text-[#1c2821] transition-all duration-200 hover:border-[#137A4F] hover:bg-[#f4f9f6] hover:text-[#0e5c3c]"
          >
            Coba Demo
            <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#137A4F] px-4 py-2 text-[13px] font-medium text-white shadow-sm shadow-[#137A4F]/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0E5C3C] hover:shadow-md hover:shadow-[#137A4F]/30 active:translate-y-0"
          >
            Hubungkan GitHub
          </Link>
        </div>

        <button
          type="button"
          aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl border border-[#dce8e0] bg-white/90 text-[#111814] transition-colors hover:bg-[#f4f9f6]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-5xl rounded-2xl border border-[#dce8e0] bg-white/95 p-4 shadow-xl backdrop-blur-xl md:hidden pointer-events-auto">
          <nav className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#3b4740] hover:bg-[#f4f9f6] hover:text-[#0E5C3C]"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#ebf1ed] pt-3">
            <Link
              href="/my-drive"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center rounded-xl border border-[#d6e4db] py-2.5 text-sm font-medium text-[#1c2821]"
            >
              Demo Drive
            </Link>
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center rounded-xl bg-[#137A4F] py-2.5 text-sm font-medium text-white"
            >
              Hubungkan
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
