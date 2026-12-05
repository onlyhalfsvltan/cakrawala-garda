
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navigation = [
  { label: "BERANDA", href: "/" },
  { label: "PROGRAM", href: "/program" },
  { label: "AGENDA", href: "/agenda" },
  { label: "BERITA", href: "/berita" },
  { label: "GALERI", href: "/galeri" },
  { label: "ORGANISASI", href: "/organisasi" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  const closeMenu = () => setMenuOpen(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Tutup menu mobile menggunakan tombol Escape.
  useEffect(() => {
    if (!menuOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#e5e8e2] bg-[#f7f7f2]/95 shadow-[0_2px_12px_rgba(21,63,50,0.04)] backdrop-blur-xl">
      <div className="container flex min-h-[72px] items-center justify-between gap-3 py-2 sm:min-h-[80px] lg:min-h-[84px]">
        {/* LOGO DAN IDENTITAS */}
        <Link
          href="/"
          onClick={closeMenu}
          aria-label="Cakrawala Garda Indonesia - Beranda"
          className="group flex min-w-0 shrink-0 items-center gap-2.5 sm:gap-3"
        >
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center sm:h-12 sm:w-12 lg:h-14 lg:w-14">
            <Image
              src="/images/ycgi.png"
              alt="Logo Yayasan Cakrawala Garda Indonesia"
              width={58}
              height={58}
              priority
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </div>

          <div className="min-w-0 leading-tight">
            <p className="truncate text-[11px] font-extrabold tracking-[0.5px] text-[#153f32] sm:text-sm">
              CAKRAWALA GARDA
            </p>

            <div className="mt-1 flex items-center gap-1.5">
              <span className="h-[2px] w-4 rounded-full bg-[#d8b76a]" />
              <p className="text-[9px] font-medium tracking-[2px] text-[#6b756f] sm:text-[10px]">
                INDONESIA
              </p>
            </div>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 xl:flex 2xl:gap-2"
        >
          {navigation.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative whitespace-nowrap rounded-lg px-3 py-3 text-[13px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a] 2xl:px-4 2xl:text-sm ${
                  active
                    ? "bg-[#edf1eb] text-[#153f32]"
                    : "text-[#59645d] hover:bg-[#edf1eb] hover:text-[#153f32]"
                }`}
              >
                {item.label}

                <span
                  className={`absolute bottom-1.5 left-1/2 h-[2px] -translate-x-1/2 rounded-full bg-[#d8b76a] transition-all duration-300 ${
                    active ? "w-5" : "w-0 group-hover:w-5"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* DESKTOP ACTION BUTTONS */}
        <div className="hidden shrink-0 items-center gap-4 xl:flex">
          <Link
            href="/anggota/login"
            className="whitespace-nowrap text-sm font-semibold text-[#153f32] transition-colors duration-200 hover:text-[#b18b3e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a]"
          >
            KEANGGOTAAN
          </Link>

          <Link
            href="/donasi"
            className="group inline-flex items-center justify-center gap-2 rounded-lg bg-[#153f32] px-5 py-3 text-sm font-bold !text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1e5847] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a] focus-visible:ring-offset-2"
          >
            Donasi
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="group flex h-10 w-10 shrink-0 flex-col items-center justify-center gap-[5px] rounded-lg border border-[#e5e8e2] bg-white text-[#153f32] transition-all duration-200 hover:border-[#d8b76a] hover:bg-[#edf1eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a] xl:hidden"
        >
          <span
            className={`h-[2px] w-5 rounded-full bg-current transition-all duration-300 ${
              menuOpen ? "translate-y-[7px] rotate-45" : ""
            }`}
          />
          <span
            className={`h-[2px] w-5 rounded-full bg-current transition-all duration-300 ${
              menuOpen ? "scale-0 opacity-0" : ""
            }`}
          />
          <span
            className={`h-[2px] w-5 rounded-full bg-current transition-all duration-300 ${
              menuOpen ? "-translate-y-[7px] -rotate-45" : ""
            }`}
          />
        </button>
      </div>

      {/* MOBILE AND TABLET MENU */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-[#e5e8e2] bg-[#f7f7f2] px-4 py-5 shadow-lg sm:px-6 xl:hidden"
        >
          <nav
            aria-label="Navigasi mobile"
            className="mx-auto flex w-full max-w-[1180px] flex-col gap-1"
          >
            {navigation.map((item) => {
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-between rounded-lg px-4 py-3.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a] ${
                    active
                      ? "bg-[#153f32] !text-white"
                      : "text-[#26332e] hover:bg-[#edf1eb] hover:text-[#153f32]"
                  }`}
                >
                  {item.label}

                  {active && (
                    <span className="h-2 w-2 rounded-full bg-[#d8b76a]" />
                  )}
                </Link>
              );
            })}

            <div className="my-3 border-t border-[#e5e8e2]" />

            {/* MEMBER LOGIN */}
            <Link
              href="/anggota/login"
              onClick={closeMenu}
              aria-current={
                pathname.startsWith("/anggota") ? "page" : undefined
              }
              className="rounded-lg px-4 py-3 text-sm font-semibold text-[#153f32] transition-colors hover:bg-[#edf1eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a]"
            >
              Login Anggota
            </Link>

            {/* DONATION BUTTON */}
            <Link
              href="/donasi"
              onClick={closeMenu}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#153f32] px-5 py-3.5 text-sm font-bold !text-white shadow-sm transition-all duration-200 hover:bg-[#1e5847] hover:!text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a] focus-visible:ring-offset-2"
            >
              Donasi Sekarang
              <span>→</span>
            </Link>

            {/* FOOTER MENU */}
            <div className="mt-4 border-t border-[#e5e8e2] pt-4 text-center">
              <p className="text-[10px] font-medium uppercase tracking-[2px] text-[#8b968e]">
                Yayasan Cakrawala Garda Indonesia
              </p>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
