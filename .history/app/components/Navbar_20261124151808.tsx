
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

const navigation = [
  { label: "Beranda", href: "/" },
  { label: "Program", href: "/program" },
  { label: "Kegiatan", href: "/kegiatan" },
  { label: "Berita", href: "/berita" },
  { label: "Galeri", href: "/galeri" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#e5e8e2] bg-[#f7f7f2]/95 backdrop-blur-md">
      <div className="container flex min-h-[68px] items-center justify-between gap-3 py-2 sm:min-h-[78px] sm:gap-5 lg:min-h-[82px]">
        {/* LOGO */}
        <Link
          href="/"
          onClick={closeMenu}
          className="flex min-w-0 shrink items-center gap-2 sm:gap-3"
        >
          <Image
            src="/images/ycgi.png"
            alt="Logo Yayasan Cakrawala Garda Indonesia"
            width={58}
            height={58}
            priority
            className="h-10 w-10 shrink-0 object-contain sm:h-12 sm:w-12 lg:h-14 lg:w-14"
          />

          <div className="min-w-0 leading-tight">
            <p className="truncate text-[11px] font-bold tracking-wide text-[#153f32] sm:text-sm">
              CAKRAWALA GARDA
            </p>
            <p className="mt-1 text-[9px] tracking-[1.5px] text-[#6b756f] sm:text-[10px]">
              INDONESIA
            </p>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-4 xl:flex 2xl:gap-6">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-[13px] font-medium text-[#26332e] transition-colors hover:text-[#b18b3e] 2xl:text-sm"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* DESKTOP ACTIONS */}
        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          <Link
            href="/anggota/login"
            className="whitespace-nowrap text-sm font-semibold text-[#153f32] transition-colors hover:text-[#b18b3e]"
          >
            Login Anggota
          </Link>

          <Link
            href="/donasi"
            className="whitespace-nowrap rounded-md bg-[#1e5847] px-4 py-3 text-sm font-semibold !text-white transition-colors hover:bg-[#2a725e] hover:!text-white"
          >
            Donasi
          </Link>
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#e5e8e2] text-[#153f32] transition-colors hover:bg-[#edf1eb] xl:hidden"
        >
          <span className="text-2xl leading-none">
            {menuOpen ? "×" : "☰"}
          </span>
        </button>
      </div>

      {/* MOBILE AND TABLET NAVIGATION */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-[#e5e8e2] bg-[#f7f7f2] px-4 py-5 sm:px-6 xl:hidden"
        >
          <nav className="mx-auto flex w-full max-w-[1180px] flex-col gap-1">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm font-medium text-[#26332e] transition-colors hover:bg-[#edf1eb] hover:text-[#b18b3e]"
              >
                {item.label}
              </Link>
            ))}

            <div className="my-2 border-t border-[#e5e8e2]" />

            <Link
              href="/anggota/login"
              onClick={closeMenu}
              className="rounded-lg px-4 py-3 text-sm font-semibold text-[#153f32] transition-colors hover:bg-[#edf1eb]"
            >
              Login Anggota
            </Link>

            <Link
              href="/donasi"
              onClick={closeMenu}
              className="mt-2 block w-full rounded-lg bg-[#153f32] px-5 py-3 text-center text-sm font-semibold !text-white transition-colors hover:bg-[#2a725e] hover:!text-white"
            >
              Donasi Sekarang
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
