
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "▦" },
  { label: "Kelola Program", href: "/admin/program", icon: "◇" },
  { label: "Kelola Kegiatan", href: "/admin/kegiatan", icon: "▣" },
  { label: "Kelola Berita", href: "/admin/berita", icon: "▤" },
  { label: "Kelola Galeri", href: "/admin/galeri", icon: "▧" },
  { label: "Data Anggota", href: "/admin/anggota", icon: "♙" },
  { label: "Data Donasi", href: "/admin/donasi", icon: "♡" },
];

export default function AdminSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      {/* HAMBURGER MOBILE */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Buka menu navigasi"
        aria-expanded={isOpen}
        className="fixed left-4 top-4 z-40 flex h-11 w-11 items-center justify-center rounded-lg bg-[#153f32] text-white shadow-lg transition hover:bg-[#102f26] lg:hidden"
      >
        <span className="text-2xl leading-none">☰</span>
      </button>

      {/* OVERLAY MOBILE */}
      {isOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 flex-col bg-[#153f32] text-white shadow-2xl transition-transform duration-300 lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:w-64 lg:shrink-0 lg:translate-x-0 lg:shadow-none ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* BRAND */}
        <div className="flex items-center justify-between border-b border-white/10 px-7 py-8">
          <div>
            <p className="text-sm font-bold tracking-wide">
              CAKRAWALA GARDA
            </p>
            <p className="mt-1 text-xs text-white/50">
              Administrator Panel
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Tutup menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-2xl text-white/70 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            ×
          </button>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-white/40">
            Menu Utama
          </p>

          {menuItems.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                  isActive
                    ? "bg-[#d8b76a] font-bold text-[#153f32]"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* LOGOUT */}
        <div className="border-t border-white/10 p-5">
          <Link
            href="/admin/login"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <span>↪</span>
            Keluar dari Admin
          </Link>
        </div>
      </aside>
    </>
  );
}
