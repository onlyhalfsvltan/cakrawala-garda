"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { label: "BERANDA", href: "/" },
  { label: "PROGRAM", href: "/program" },
  { label: "AGENDA", href: "/agenda" },
  { label: "BERITA", href: "/berita" },
  { label: "GALERI", href: "/galeri" },
  { label: "ORGANISASI", href: "/organisasi" },
  { label: "KEANGGOTAAN", href: "/anggota" },
];

export default function NavbarLinks() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi utama"
      className="flex items-center gap-6"
    >
      {menuItems.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`relative py-2 text-xs font-semibold transition-colors after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:-translate-x-1/2 after:rounded-full after:bg-[#d8b76a] after:transition-all after:duration-300 ${
              isActive
                ? "text-[#153f32] after:w-4"
                : "text-[#26332e] after:w-0 hover:after:w-4"
            }`}
          >
            {item.label}
          </Link>
        );
      })}

      <Link
        href="/donasi"
        className="inline-flex items-center gap-2 rounded-lg bg-[#153f32] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#102f26]"
      >
        Donasi
        <span aria-hidden="true">→</span>
      </Link>
    </nav>
  );
}