
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  Newspaper,
  Images,
  UserRound,
  Wallet,
  Menu,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";

const statistics = [
  {
    label: "Total Anggota",
    value: "0",
    detail: "Anggota terdaftar",
    icon: <UserRound size={21} />,
    color: "bg-blue-50 text-blue-700",
  },
  {
    label: "Total Donasi",
    value: "Rp0",
    detail: "Donasi terverifikasi",
    icon: <Wallet size={21} />,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    label: "Total Berita",
    value: "0",
    detail: "Artikel dipublikasikan",
    icon: <Newspaper size={21} />,
    color: "bg-amber-50 text-amber-700",
  },
  {
    label: "Total Agenda",
    value: "0",
    detail: "Agenda yayasan",
    icon: <CalendarDays size={21} />,
    color: "bg-purple-50 text-purple-700",
  },
];

export default function AdminDashboardPage() {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [adminName, setAdminName] = useState("Administrator");
  const [adminRole, setAdminRole] = useState("Admin Yayasan");

  // Mengambil nama dan role administrator
  useEffect(() => {
    let active = true;

    const getAdminInfo = async () => {
      try {
        const response = await fetch("/api/admin/role", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (!response.ok) return;

        const data = await response.json();

        if (active) {
          setIsSuperAdmin(data.isSuperAdmin === true);
          setAdminName(data.name || "Administrator");
          setAdminRole(
            data.isSuperAdmin ? "Super Admin" : "Admin Yayasan"
          );
        }
      } catch (error) {
        console.error(
          "Gagal mengambil informasi administrator:",
          error
        );
      }
    };

    getAdminInfo();

    return () => {
      active = false;
    };
  }, []);

  // Menu sidebar
  const menuGroups = [
    {
      title: "UTAMA",
      items: [
        {
          label: "Dashboard",
          href: "/admin/dashboard",
          icon: LayoutDashboard,
        },
      ],
    },
    {
      title: "KONTEN WEBSITE",
      items: [
        {
          label: "Kelola Program",
          href: "/admin/program",
          icon: BookOpen,
        },
        {
          label: "Kelola Agenda",
          href: "/admin/agenda",
          icon: CalendarDays,
        },
        {
          label: "Kelola Berita",
          href: "/admin/berita",
          icon: Newspaper,
        },
        {
          label: "Kelola Galeri",
          href: "/admin/galeri",
          icon: Images,
        },
      ],
    },
    {
      title: "MANAJEMEN",
      items: [
        {
          label: "Data Anggota",
          href: "/admin/anggota",
          icon: UserRound,
        },
        {
          label: "Data Donasi",
          href: "/admin/donasi",
          icon: Wallet,
        },
        ...(isSuperAdmin
          ? [
              {
                label: "Manajemen Admin",
                href: "/admin/administrator",
                icon: ShieldCheck,
              },
            ]
          : []),
      ],
    },
  ];

  return (
    <main className="min-h-screen bg-[#f4f6f3]">
      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#102f26] text-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* BRAND */}
        <div className="border-b border-white/10 px-7 py-7">
          <p className="text-lg font-bold tracking-wide">
            CAKRAWALA GARDA
          </p>
          <p className="mt-1 text-xs text-white/55">
            Administrator Panel
          </p>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
          {menuGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-white/40">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                        active
                          ? "bg-[#d8b76a] text-[#102f26]"
                          : "text-white/75 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon size={18} />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* SIDEBAR FOOTER */}
        <div className="border-t border-white/10 p-5">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <ExternalLink size={17} />
            Lihat Website
          </Link>

          <form action="/admin/logout" method="POST">
            <button
              type="submit"
              className="mt-1 w-full rounded-xl px-3 py-3 text-left text-sm text-red-300 transition hover:bg-red-500/10"
            >
              Keluar dari Admin
            </button>
          </form>

          <p className="mt-4 px-3 text-[10px] text-white/40">
            © 2026 Cakrawala Garda Indonesia
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="min-w-0 lg:pl-72">
        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-[88px] items-center justify-between border-b border-[#e5e8e2] bg-white/95 px-5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#e5e8e2] text-[#153f32] transition hover:bg-[#f4f6f3] lg:hidden"
              aria-label="Buka menu"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#929b94]">
                Administrator Panel
              </p>
              <h1 className="mt-1 text-xl font-bold text-[#153f32] sm:text-2xl">
                Dashboard
              </h1>
            </div>
          </div>

          {/* INFORMASI ADMIN */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#153f32] font-bold uppercase text-[#d8b76a]">
              {adminName.charAt(0)}
            </div>

            <div className="hidden min-w-0 sm:block">
              <p className="max-w-[200px] truncate text-sm font-bold text-[#153f32]">
                {adminName}
              </p>
              <p className="text-xs text-[#929b94]">
                {adminRole}
              </p>
            </div>
          </div>
        </header>

        <div className="space-y-8 p-5 sm:p-8">
          {/* WELCOME BANNER */}
          <section className="relative overflow-hidden rounded-2xl bg-[#153f32] p-7 text-white sm:p-9">
            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
            <div className="absolute -bottom-24 right-36 h-48 w-48 rounded-full bg-[#d8b76a]/10" />

            <div className="relative z-10 max-w-2xl">
              <p className="text-sm font-medium text-[#d8b76a]">
                PANEL ADMINISTRATOR
              </p>

              <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
                Selamat Datang, {adminName}!
              </h2>

              <p className="mt-3 text-sm leading-7 text-white/75 sm:text-base">
                Kelola informasi dan pantau perkembangan
                Yayasan Cakrawala Garda Indonesia melalui
                panel administrator.
              </p>

              <Link
                href="/"
                target="_blank"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#d8b76a] px-5 py-3 text-sm font-bold text-[#153f32] transition hover:bg-[#c7a653]"
              >
                Lihat Website
                <span>↗</span>
              </Link>
            </div>
          </section>

          {/* STATISTICS */}
          <section>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#153f32]">
                Ringkasan Website
              </h2>
              <p className="mt-1 text-sm text-[#7b867e]">
                Gambaran umum data pengelolaan yayasan.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statistics.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#e8ebe6] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-[#7b867e]">
                      {item.label}
                    </p>

                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
                    >
                      {item.icon}
                    </div>
                  </div>

                  <h3 className="mt-5 text-2xl font-bold text-[#153f32]">
                    {item.value}
                  </h3>

                  <p className="mt-1 text-xs text-[#929b94]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* RECENT ACTIVITY */}
          <section>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#153f32]">
                Aktivitas Terbaru
              </h2>
              <p className="mt-1 text-sm text-[#7b867e]">
                Informasi aktivitas pada panel administrator.
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#e8ebe6] bg-white shadow-sm">
              <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#edf3ef] text-3xl text-[#153f32]">
                  ▤
                </div>

                <h3 className="mt-4 font-bold text-[#153f32]">
                  Belum Ada Aktivitas
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-[#8b968e]">
                  Aktivitas pengelolaan website akan ditampilkan
                  di bagian ini setelah sistem terhubung dengan database.
                </p>
              </div>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="border-t border-[#e2e7e1] pt-5 text-center text-xs text-[#929b94]">
            © 2026 Yayasan Cakrawala Garda Indonesia. Administrator Panel.
          </footer>
        </div>
      </section>
    </main>
  );
}
