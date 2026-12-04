"use client";

import Link from "next/link";
import { useState } from "react";
import Image from "next/image";

const navigation = [
  { label: "Beranda", href: "/" },
  { label: "Tentang Kami", href: "/tentang-kami" },
  { label: "Program", href: "/program" },
  { label: "Kegiatan", href: "/kegiatan" },
  { label: "Berita", href: "/berita" },
  { label: "Galeri", href: "/galeri" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#e5e8e2] bg-[#f7f7f2]/95 backdrop-blur-md">
      <div className="container flex min-h-[82px] items-center justify-between gap-6">
        {/* LOGO */}
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <Image
  src="/images/ycgi.png"
  alt="Logo Yayasan Cakrawala Garda Indonesia"
  width={58}
  height={58}
  priority
  className="h-14 w-14 object-contain"
/>

          <div className="leading-tight">
            <p className="text-sm font-bold tracking-wide text-[#153f32]">
              CAKRAWALA GARDA
            </p>
            <p className="mt-1 text-[10px] tracking-[1.5px] text-[#6b756f]">
              INDONESIA
            </p>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-6 lg:flex">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[13px] font-medium text-[#26332e] transition-colors hover:text-[#b18b3e]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* DESKTOP ACTIONS */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <Link
            href="/anggota/login"
            className="text-sm font-semibold text-[#153f32] transition-colors hover:text-[#b18b3e]"
          >
            Login Anggota
          </Link>

          <Link
            href="/donasi"
            className="rounded-md bg-[#153f32] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#102f26]"
          >
            Donasi
          </Link>
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          aria-label="Buka menu navigasi"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-md border border-[#e5e8e2] text-[#153f32] lg:hidden"
        >
          <span className="text-2xl">{menuOpen ? "×" : "☰"}</span>
        </button>
      </div>

      {/* MOBILE NAVIGATION */}
      {menuOpen && (
        <div className="border-t border-[#e5e8e2] bg-[#f7f7f2] px-6 py-5 lg:hidden">
          <nav className="container flex flex-col gap-4">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-medium text-[#26332e] hover:text-[#b18b3e]"
              >
                {item.label}
              </Link>
            ))}

            <hr className="border-[#e5e8e2]" />

            <Link
              href="/anggota/login"
              onClick={() => setMenuOpen(false)}
              className="text-sm font-semibold text-[#153f32]"
            >
              Login Anggota
            </Link>

            <Link
              href="/donasi"
              onClick={() => setMenuOpen(false)}
              className="rounded-md bg-[#153f32] px-5 py-3 text-center text-sm font-semibold text-white"
            >
              Donasi Sekarang
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
