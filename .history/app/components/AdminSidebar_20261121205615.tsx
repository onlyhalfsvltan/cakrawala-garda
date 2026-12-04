
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: "dashboard",
    section: "Utama",
  },
  {
    label: "Kelola Program",
    href: "/admin/program",
    icon: "program",
    section: "Konten Website",
  },
  {
    label: "Kelola Kegiatan",
    href: "/admin/kegiatan",
    icon: "activity",
    section: "Konten Website",
  },
  {
    label: "Kelola Berita",
    href: "/admin/berita",
    icon: "news",
    section: "Konten Website",
  },
  {
    label: "Kelola Galeri",
    href: "/admin/galeri",
    icon: "gallery",
    section: "Konten Website",
  },
  {
    label: "Data Anggota",
    href: "/admin/anggota",
    icon: "users",
    section: "Manajemen",
  },
  {
    label: "Data Donasi",
    href: "/admin/donasi",
    icon: "donation",
    section: "Manajemen",
  },
];

const iconPaths: Record<string, string[]> = {
  dashboard: [
    "M3 3h7v7H3z",
    "M14 3h7v7h-7z",
    "M14 14h7v7h-7z",
    "M3 14h7v7H3z",
  ],
  program: [
    "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z",
    "M4 5.5v13",
    "M8 7h8",
    "M8 11h7",
  ],
  activity: [
    "M8 2v4",
    "M16 2v4",
    "M3 10h18",
    "M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z",
    "m9 16 2 2 4-4",
  ],
  news: [
    "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z",
    "M14 2v6h6",
    "M8 13h8",
    "M8 17h8",
  ],
  gallery: [
    "M3 3h18v18H3z",
    "m3 15 5-5 4 4 3-3 6 6",
    "M14 8h.01",
  ],
  users: [
    "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2",
    "M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
    "M20 21v-2a4 4 0 0 0-3-3.87",
    "M16 3.13a4 4 0 0 1 0 7.75",
  ],
  donation: [
    "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z",
  ],
};

function SidebarIcon({ name }: { name: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[19px] w-[19px] shrink-0"
      aria-hidden="true"
    >
      {iconPaths[name]?.map((path, index) => (
        <path key={index} d={path} />
      ))}
    </svg>
  );
}

export default function AdminSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const sections = ["Utama", "Konten Website", "Manajemen"];

  return (
    <>
      {/* MOBILE HAMBURGER */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Buka navigasi admin"
        aria-expanded={isOpen}
        className="fixed left-4 top-4 z-40 flex h-11 w-11 items-center justify-center rounded-xl border border-[#e5e8e2] bg-white text-[#153f32] shadow-md transition hover:bg-[#f4f6f3] lg:hidden"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="h-6 w-6"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* MOBILE OVERLAY */}
      {isOpen && (
        <button
          type="button"
          aria-label="Tutup navigasi"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-[#102f26]/50 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[272px] flex-col border-r border-white/10 bg-[#153f32] text-white shadow-2xl transition-transform duration-300 ease-in-out lg:sticky lg:top-0 lg:z-30 lg:w-[260px] lg:shrink-0 lg:translate-x-0 lg:shadow-none ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* BRAND */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#d8b76a] text-sm font-extrabold tracking-tight text-[#153f32]">
              CG
            </div>

            <div>
              <h2 className="text-sm font-bold tracking-wide">
                CAKRAWALA GARDA
              </h2>
              <p className="mt-1 text-[11px] tracking-wide text-white/50">
                Administrator Panel
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Tutup menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-white/60 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            ×
          </button>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 overflow-y-auto px-4 py-6">
          {sections.map((section) => {
            const items = menuItems.filter(
              (item) => item.section === section
            );

            return (
              <div key={section} className="mb-7 last:mb-0">
                <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.8px] text-white/40">
                  {section}
                </p>

                <div className="space-y-1">
                  {items.map((item) => {
                    const isActive = pathname === item.href;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        aria-current={isActive ? "page" : undefined}
                        className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-[#d8b76a] text-[#153f32] shadow-sm"
                            : "text-white/70 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <SidebarIcon name={item.icon} />

                        <span className="flex-1">{item.label}</span>

                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#153f32]" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* BOTTOM SECTION */}
        <div className="border-t border-white/10 p-4">
          <Link
            href="/"
            target="_blank"
            className="mb-2 flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium text-white/65 transition hover:bg-white/10 hover:text-white"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-[19px] w-[19px]"
            >
              <path d="M14 3h7v7" />
              <path d="M10 14 21 3" />
              <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
            </svg>
            Lihat Website
          </Link>

          <Link
            href="/admin/login"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium text-[#f0c5bd] transition hover:bg-red-400/10 hover:text-red-200"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-[19px] w-[19px]"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="M16 17l5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
            Keluar dari Admin
          </Link>

          <div className="mt-4 border-t border-white/10 pt-4 text-center">
            <p className="text-[10px] tracking-wide text-white/35">
              YAYASAN CAKRAWALA GARDA INDONESIA
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
