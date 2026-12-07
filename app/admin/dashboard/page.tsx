
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import AdminNotificationBell from "./AdminNotificationBell";
import {
  LayoutDashboard,
  CalendarDays,
  Newspaper,
  Images,
  UserRound,
  Wallet,
  Menu,
  ExternalLink,
  ShieldCheck,
  BookOpen,
  LoaderCircle,
  Clock3,
  Activity,
  Contact,
} from "lucide-react";

type AdminInfo = {
  name?: string;
  isSuperAdmin?: boolean;
};

type AdminProfile = {
  full_name?: string;
  avatar_url?: string | null;
};

type ActivityLog = {
  id: string;
  user_id: string | null;
  user_name: string;
  user_role: "admin" | "super_admin";
  action: string;
  category: string;
  description: string;
  created_at: string;
};

type DashboardStats = {
  members: number;
  articles: number;
  agendas: number;
  galleries: number;
};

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
    ],
  },
  {
    title: "AKUN",
    items: [
      {
        label: "Profil Admin",
        href: "/admin/profil",
        icon: Contact,
      },
    ],
  },
];

function getCategoryIcon(category: string) {
  switch (category) {
    case "Agenda":
      return CalendarDays;
    case "Berita":
      return Newspaper;
    case "Galeri":
      return Images;
    case "Anggota":
      return UserRound;
    case "Administrator":
      return ShieldCheck;
    case "Donasi":
      return Wallet;
    default:
      return Activity;
  }
}

function formatActivityDate(dateString: string) {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function AdminDashboardPage() {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [adminName, setAdminName] = useState("Administrator");
  const [adminAvatarUrl, setAdminAvatarUrl] = useState<string | null>(null);
  const [adminRole, setAdminRole] = useState("Admin Yayasan");
  const [adminError, setAdminError] = useState("");

  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [isActivityLoading, setIsActivityLoading] = useState(true);
  const [activityError, setActivityError] = useState("");

  const [dashboardStats, setDashboardStats] =
    useState<DashboardStats | null>(null);
  const [isStatsLoading, setIsStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  // Mengambil informasi administrator dan foto profil
  useEffect(() => {
    let active = true;

    const getAdminInfo = async () => {
      try {
        setAdminError("");

        const [roleResponse, profileResponse] = await Promise.all([
          fetch("/api/admin/role", {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
          }),
          fetch("/api/admin/profile", {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
          }),
        ]);

        if (!roleResponse.ok) {
          throw new Error("Informasi administrator tidak dapat dimuat.");
        }

        const roleData: AdminInfo = await roleResponse.json();

        let profileData: { profile?: AdminProfile } | null = null;

        if (profileResponse.ok) {
          profileData = await profileResponse.json();
        }

        if (!active) return;

        const superAdmin = roleData.isSuperAdmin === true;

        setIsSuperAdmin(superAdmin);
        setAdminName(
          profileData?.profile?.full_name?.trim() ||
            roleData.name?.trim() ||
            "Administrator"
        );
        setAdminAvatarUrl(profileData?.profile?.avatar_url || null);
        setAdminRole(superAdmin ? "Super Admin" : "Admin Yayasan");
      } catch (error) {
        if (!active) return;

        setAdminError(
          error instanceof Error
            ? error.message
            : "Gagal mengambil informasi administrator."
        );
      }
    };

    getAdminInfo();

    return () => {
      active = false;
    };
  }, []);

  // Mengambil jumlah seluruh data website
  useEffect(() => {
    let active = true;

    const getDashboardStats = async () => {
      try {
        setIsStatsLoading(true);

        const response = await fetch("/api/admin/dashboard-stats", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Ringkasan data gagal dimuat."
          );
        }

        if (!active) return;

        setDashboardStats(data.stats);
        setStatsError("");
      } catch (error) {
        if (!active) return;

        setStatsError(
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat mengambil ringkasan data."
        );
      } finally {
        if (active) {
          setIsStatsLoading(false);
        }
      }
    };

    getDashboardStats();

    return () => {
      active = false;
    };
  }, []);

  // Mengambil riwayat aktivitas administrator
  useEffect(() => {
    let active = true;
    let isFirstLoad = true;

    const getActivities = async () => {
      try {
        if (isFirstLoad) {
          setIsActivityLoading(true);
        }

        const response = await fetch("/api/admin/activity-logs", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (!response.ok) {
          const result = await response.json().catch(() => null);

          throw new Error(
            result?.message || "Riwayat aktivitas gagal dimuat."
          );
        }

        const data: { activities?: ActivityLog[] } =
          await response.json();

        if (!active) return;

        setActivities(data.activities || []);
        setActivityError("");
      } catch (error) {
        if (!active) return;

        setActivityError(
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat mengambil riwayat aktivitas."
        );
      } finally {
        if (active && isFirstLoad) {
          setIsActivityLoading(false);
          isFirstLoad = false;
        }
      }
    };

    getActivities();

    const interval = setInterval(getActivities, 30_000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Data ringkasan dashboard
  const statistics = [
    {
      label: "Total Anggota",
      value: isStatsLoading
        ? "..."
        : dashboardStats?.members.toLocaleString("id-ID") ?? "—",
      detail: statsError
        ? "Gagal memuat data"
        : "Seluruh pendaftaran anggota",
      icon: <UserRound size={21} />,
      color: "bg-blue-50 text-blue-700",
      href: "/admin/anggota",
    },
    {
      label: "Total Berita",
      value: isStatsLoading
        ? "..."
        : dashboardStats?.articles.toLocaleString("id-ID") ?? "—",
      detail: statsError
        ? "Gagal memuat data"
        : "Draft dan dipublikasikan",
      icon: <Newspaper size={21} />,
      color: "bg-amber-50 text-amber-700",
      href: "/admin/berita",
    },
    {
      label: "Total Agenda",
      value: isStatsLoading
        ? "..."
        : dashboardStats?.agendas.toLocaleString("id-ID") ?? "—",
      detail: statsError
        ? "Gagal memuat data"
        : "Seluruh data agenda",
      icon: <CalendarDays size={21} />,
      color: "bg-purple-50 text-purple-700",
      href: "/admin/agenda",
    },
    {
      label: "Total Galeri",
      value: isStatsLoading
        ? "..."
        : dashboardStats?.galleries.toLocaleString("id-ID") ?? "—",
      detail: statsError
        ? "Gagal memuat data"
        : "Draft dan dipublikasikan",
      icon: <Images size={21} />,
      color: "bg-pink-50 text-pink-700",
      href: "/admin/galeri",
    },
    {
      label: "Total Donasi",
      value: "—",
      detail: "Fitur belum tersedia",
      icon: <Wallet size={21} />,
      color: "bg-emerald-50 text-emerald-700",
      href: "/admin/donasi",
    },
  ];

  // Menu Manajemen Admin hanya untuk Super Admin
  const visibleMenuGroups = menuGroups.map((group) => {
    if (group.title !== "MANAJEMEN" || !isSuperAdmin) {
      return group;
    }

    return {
      ...group,
      items: [
        ...group.items,
        {
          label: "Manajemen Admin",
          href: "/admin/administrator",
          icon: ShieldCheck,
        },
      ],
    };
  });

  return (
    <main className="min-h-screen bg-[#f4f6f3]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#102f26] text-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="border-b border-white/10 px-7 py-7">
          <p className="text-lg font-bold tracking-wide">
            CAKRAWALA GARDA
          </p>
          <p className="mt-1 text-xs text-white/55">
            Administrator Panel
          </p>
        </div>

        <nav
          aria-label="Navigasi administrator"
          className="flex-1 space-y-7 overflow-y-auto px-4 py-7"
        >
          {visibleMenuGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-white/40">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href ||
                    (item.href === "/admin/profil" &&
                      pathname.startsWith("/admin/profil"));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      aria-current={active ? "page" : undefined}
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

        <div className="border-t border-white/10 p-5">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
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

      <section className="min-w-0 lg:pl-72">
        <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between gap-3 border-b border-[#e5e8e2] bg-white/95 px-4 backdrop-blur sm:min-h-[88px] sm:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#e5e8e2] text-[#153f32] transition hover:bg-[#f4f6f3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] lg:hidden"
              aria-label="Buka menu"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#929b94]">
                Administrator Panel
              </p>
              <h1 className="mt-1 text-xl font-bold text-[#153f32] sm:text-2xl">
                Dashboard
              </h1>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-3">
            <AdminNotificationBell />

            {/* Akses cepat ke Profil Admin */}
            <Link
              href="/admin/profil"
              className="flex min-w-0 items-center gap-3 rounded-xl transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
              aria-label="Lihat profil administrator"
              title="Profil Admin"
            >
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#153f32] font-bold uppercase text-[#d8b76a]">
                {adminAvatarUrl ? (
                  <Image
                    key={adminAvatarUrl}
                    src={adminAvatarUrl}
                    alt="Foto profil administrator"
                    fill
                    sizes="40px"
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  adminName.charAt(0)
                )}
              </div>

              <div className="hidden min-w-0 sm:block">
                <p className="max-w-[200px] truncate text-sm font-bold text-[#153f32]">
                  {adminName}
                </p>
                <p className="text-xs text-[#929b94]">
                  {adminRole}
                </p>
              </div>
            </Link>
          </div>
        </header>

        <div className="mx-auto max-w-[1440px] space-y-8 p-4 sm:p-8">
          {adminError && (
            <div
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800"
            >
              {adminError}
            </div>
          )}

          <section className="relative overflow-hidden rounded-2xl bg-[#153f32] p-6 text-white sm:p-9">
            <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
            <div className="pointer-events-none absolute -bottom-24 right-36 h-48 w-48 rounded-full bg-[#d8b76a]/10" />

            <div className="relative z-10 max-w-2xl">
              <p className="text-sm font-medium text-[#d8b76a]">
                PANEL ADMINISTRATOR
              </p>

              <h2 className="mt-3 break-words text-2xl font-bold leading-tight sm:text-3xl">
                Selamat Datang, {adminName}!
              </h2>

              <p className="mt-3 text-sm leading-7 text-white/75 sm:text-base">
                Kelola informasi dan pantau perkembangan Yayasan Cakrawala
                Garda Indonesia melalui panel administrator.
              </p>

              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#d8b76a] px-5 py-3 text-sm font-bold text-[#153f32] transition hover:bg-[#c7a653] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#153f32]"
              >
                Lihat Website
                <ExternalLink size={15} />
              </Link>
            </div>
          </section>

          <section>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#153f32]">
                Ringkasan Website
              </h2>
              <p className="mt-1 text-sm text-[#7b867e]">
                Gambaran umum data pengelolaan yayasan.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
              {statistics.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="group rounded-xl border border-[#e8ebe6] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-[#7b867e]">
                      {item.label}
                    </p>

                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.color}`}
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

                  <p className="mt-4 text-xs font-semibold text-[#153f32] transition group-hover:text-[#b18d42]">
                    Buka pengelolaan →
                  </p>
                </Link>
              ))}
            </div>
          </section>

          {/* AKTIVITAS TERBARU */}
          <section>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#153f32]">
                Aktivitas Terbaru
              </h2>
              <p className="mt-1 text-sm text-[#7b867e]">
                Riwayat aktivitas pengelolaan website.
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#e8ebe6] bg-white shadow-sm">
              {isActivityLoading ? (
                <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                  <LoaderCircle
                    size={30}
                    className="animate-spin text-[#153f32]"
                  />
                  <p className="mt-4 text-sm text-[#8b968e]">
                    Memuat riwayat aktivitas...
                  </p>
                </div>
              ) : activityError ? (
                <div
                  role="alert"
                  className="px-5 py-10 text-center"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
                    <Activity size={25} />
                  </div>
                  <h3 className="mt-4 font-bold text-[#153f32]">
                    Gagal Memuat Aktivitas
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#8b968e]">
                    {activityError}
                  </p>
                </div>
              ) : activities.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#edf3ef] text-[#153f32]">
                    <BookOpen size={27} />
                  </div>

                  <h3 className="mt-4 font-bold text-[#153f32]">
                    Belum Ada Aktivitas
                  </h3>

                  <p className="mt-2 max-w-md text-sm leading-6 text-[#8b968e]">
                    Belum ada riwayat aktivitas administrator yang tercatat.
                    Aktivitas akan muncul setelah fitur pencatatan
                    dihubungkan dengan pengelolaan website.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#edf0ec]">
                  {activities.map((item) => {
                    const Icon = getCategoryIcon(item.category);

                    return (
                      <div
                        key={item.id}
                        className="flex gap-4 px-5 py-5 transition hover:bg-[#fafbf9] sm:px-6"
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf3ef] text-[#153f32]">
                          <Icon size={20} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-[#153f32]">
                              {item.user_name}
                            </p>

                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                item.user_role === "super_admin"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-blue-50 text-blue-700"
                              }`}
                            >
                              {item.user_role === "super_admin"
                                ? "Super Admin"
                                : "Admin"}
                            </span>

                            <span className="rounded-full bg-[#f1f4f0] px-2.5 py-1 text-[10px] font-semibold text-[#66736a]">
                              {item.category}
                            </span>
                          </div>

                          <p className="mt-2 text-sm font-semibold text-[#34483b]">
                            {item.action}
                          </p>

                          <p className="mt-1 break-words text-sm leading-6 text-[#849087]">
                            {item.description}
                          </p>

                          <div className="mt-3 flex items-center gap-1.5 text-xs text-[#9aa39c]">
                            <Clock3 size={13} />
                            {formatActivityDate(item.created_at)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          <footer className="border-t border-[#e2e7e1] pt-5 text-center text-xs text-[#929b94]">
            © 2026 Yayasan Cakrawala Garda Indonesia. Administrator Panel.
          </footer>
        </div>
      </section>
    </main>
  );
}
