
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Newspaper,
  Images,
  UserRound,
  Wallet,
  Menu,
  ExternalLink,
  X,
  Search,
  LoaderCircle,
  CircleAlert,
  CheckCircle2,
  Clock3,
  CreditCard,
  Building2,
  Heart,
  RefreshCw,
  FileText,
  Eye,
} from "lucide-react";

type PaymentStatus =
  | "pending_payment"
  | "pending_verification"
  | "paid"
  | "rejected";

type Donation = {
  id: string;
  donation_code: string;
  donor_name: string;
  donor_email: string;
  donor_phone: string;
  donor_whatsapp: string | null;
  is_anonymous: boolean;
  amount: number;
  message: string | null;
  payment_method: "bri" | "qris";
  payment_status: PaymentStatus;
  proof_path: string | null;
  proof_url: string | null;
  proof_signed_url: string | null;
  admin_notes: string | null;
  admin_note: string | null;
  verified_by: string | null;
  verified_at: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

type FilterStatus = "Semua" | PaymentStatus;
type FilterMethod = "Semua" | "bri" | "qris";

const menuGroups = [
  {
    title: "UTAMA",
    items: [
      { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "KONTEN WEBSITE",
    items: [
      { label: "Kelola Agenda", href: "/admin/agenda", icon: CalendarDays },
      { label: "Kelola Berita", href: "/admin/berita", icon: Newspaper },
      { label: "Kelola Galeri", href: "/admin/galeri", icon: Images },
    ],
  },
  {
    title: "MANAJEMEN",
    items: [
      { label: "Data Anggota", href: "/admin/anggota", icon: UserRound },
      { label: "Data Donasi", href: "/admin/donasi", icon: Wallet },
    ],
  },
];

const inputClass =
  "w-full rounded-xl border border-[#e5e8e2] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#9ca59e] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10";

const buttonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18d42] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

function formatDate(date: string | null) {
  if (!date) return "Tidak tersedia";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Tanggal tidak tersedia";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

function getStatusLabel(status: PaymentStatus) {
  const labels: Record<PaymentStatus, string> = {
    pending_payment: "Menunggu Pembayaran",
    pending_verification: "Menunggu Verifikasi",
    paid: "Berhasil",
    rejected: "Ditolak",
  };

  return labels[status];
}

function getMethodLabel(method: Donation["payment_method"]) {
  return method === "bri" ? "Transfer BRI" : "QRIS";
}

function StatusBadge({ status }: { status: PaymentStatus }) {
  const styles: Record<PaymentStatus, string> = {
    pending_payment: "bg-gray-100 text-gray-700",
    pending_verification: "bg-amber-50 text-amber-700",
    paid: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-600",
  };

  const icons: Record<PaymentStatus, ReactNode> = {
    pending_payment: <Clock3 size={13} />,
    pending_verification: <Clock3 size={13} />,
    paid: <CheckCircle2 size={13} />,
    rejected: <CircleAlert size={13} />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${styles[status]}`}
    >
      {icons[status]}
      {getStatusLabel(status)}
    </span>
  );
}

function StatCard({
  label,
  value,
  note,
  icon,
  iconClass,
  valueClass = "",
}: {
  label: string;
  value: string | number;
  note: string;
  icon: ReactNode;
  iconClass: string;
  valueClass?: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-[#6b756f]">{label}</p>
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
        >
          {icon}
        </span>
      </div>

      <p
        className={`mt-4 break-words text-2xl font-bold text-[#153f32] sm:text-3xl ${valueClass}`}
      >
        {value}
      </p>

      <p className="mt-1 text-xs leading-5 text-[#8a948d]">{note}</p>
    </div>
  );
}

export default function AdminDonationsPage() {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [donations, setDonations] = useState<Donation[]>([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterStatus>("Semua");
  const [methodFilter, setMethodFilter] = useState<FilterMethod>("Semua");

  const [selectedDonation, setSelectedDonation] =
    useState<Donation | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [adminName, setAdminName] = useState("Administrator");
  const [adminRole, setAdminRole] = useState("Admin Yayasan");

  // Foto profil administrator.
  const [adminAvatarUrl, setAdminAvatarUrl] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState("");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [adminNote, setAdminNote] = useState("");

  const [refreshing, setRefreshing] = useState(false);

  // Mengambil informasi administrator.
  useEffect(() => {
    let active = true;

    async function getAdminInfo() {
      try {
        const response = await fetch("/api/admin/role", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (!response.ok) return;

        const data = await response.json();

        if (active) {
          setAdminName(
            typeof data.name === "string" && data.name.trim()
              ? data.name.trim()
              : "Administrator"
          );

          setAdminRole(
            data.isSuperAdmin ? "Super Admin" : "Admin Yayasan"
          );
        }
      } catch (error) {
        console.error("Gagal mengambil informasi administrator:", error);
      }
    }

    void getAdminInfo();

    return () => {
      active = false;
    };
  }, []);

  // Mengambil foto profil dari API administrator.
  useEffect(() => {
    let active = true;

    async function getAdminProfile() {
      try {
        const response = await fetch("/api/admin/profile", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (!response.ok) return;

        const data = await response.json();

        if (active) {
          const avatarUrl = data.profile?.avatar_url;

          setAdminAvatarUrl(
            typeof avatarUrl === "string" && avatarUrl.trim()
              ? avatarUrl.trim()
              : null
          );
        }
      } catch (error) {
        console.error("Gagal mengambil foto profil administrator:", error);
      }
    }

    void getAdminProfile();

    return () => {
      active = false;
    };
  }, []);

  // Mengambil data donasi dari API.
  const fetchDonations = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }

    setErrorMessage("");

    try {
      const response = await fetch("/api/admin/donations", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal mengambil data donasi."
        );
      }

      setDonations(
        Array.isArray(result.donations) ? result.donations : []
      );

      return true;
    } catch (error) {
      console.error("Fetch donations error:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengambil data donasi."
      );

      return false;
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchDonations();
  }, [fetchDonations]);

  // Modal: Escape, penguncian scroll, dan pengembalian fokus.
  useEffect(() => {
    if (!isModalOpen) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        setIsModalOpen(false);
        setSelectedDonation(null);
        setAdminNote("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [isModalOpen, busy]);

  // Sidebar mobile.
  useEffect(() => {
    if (!sidebarOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen]);

  // Statistik transaksi.
  const successfulDonations = useMemo(
    () => donations.filter((item) => item.payment_status === "paid"),
    [donations]
  );

  const totalCollected = useMemo(
    () =>
      successfulDonations.reduce(
        (total, item) => total + Number(item.amount),
        0
      ),
    [successfulDonations]
  );

  const pendingCount = useMemo(
    () =>
      donations.filter(
        (item) => item.payment_status === "pending_verification"
      ).length,
    [donations]
  );

  const pendingPaymentCount = useMemo(
    () =>
      donations.filter(
        (item) => item.payment_status === "pending_payment"
      ).length,
    [donations]
  );

  const rejectedCount = useMemo(
    () =>
      donations.filter((item) => item.payment_status === "rejected")
        .length,
    [donations]
  );

  const briCount = useMemo(
    () =>
      donations.filter((item) => item.payment_method === "bri").length,
    [donations]
  );

  const qrisCount = useMemo(
    () =>
      donations.filter((item) => item.payment_method === "qris").length,
    [donations]
  );

  // Pencarian dan filter.
  const filteredDonations = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("id-ID");

    return donations.filter((item) => {
      const searchableName = item.is_anonymous
        ? "donatur anonim"
        : item.donor_name ?? "";

      const matchesSearch =
        searchableName.toLocaleLowerCase("id-ID").includes(keyword) ||
        (item.donation_code ?? "")
          .toLocaleLowerCase("id-ID")
          .includes(keyword) ||
        (!item.is_anonymous &&
          (item.donor_email ?? "")
            .toLocaleLowerCase("id-ID")
            .includes(keyword)) ||
        (!item.is_anonymous &&
          (item.donor_phone ?? "").includes(keyword));

      const matchesStatus =
        filter === "Semua" || item.payment_status === filter;

      const matchesMethod =
        methodFilter === "Semua" ||
        item.payment_method === methodFilter;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [donations, search, filter, methodFilter]);

  const openDetail = (donation: Donation) => {
    setSelectedDonation(donation);
    setAdminNote(
      donation.admin_notes || donation.admin_note || ""
    );
    setIsModalOpen(true);
  };

  const closeDetail = () => {
    if (busy) return;

    setIsModalOpen(false);
    setSelectedDonation(null);
    setAdminNote("");
  };

  // Verifikasi atau penolakan donasi melalui API.
  const updateStatus = async (
    status: "paid" | "rejected"
  ) => {
    if (!selectedDonation || busy) return;

    if (
      status === "paid" &&
      (!selectedDonation.proof_path ||
        !selectedDonation.proof_signed_url)
    ) {
      setErrorMessage(
        "Bukti pembayaran tidak tersedia. Donasi belum dapat diverifikasi."
      );
      return;
    }

    const confirmation =
      status === "paid"
        ? "Apakah kamu yakin ingin memverifikasi pembayaran donasi ini?"
        : "Apakah kamu yakin ingin menolak pembayaran donasi ini?";

    if (!window.confirm(confirmation)) return;

    setBusy(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/admin/donations", {
        method: "PATCH",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: selectedDonation.id,
          status,
          adminNote,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal memperbarui status donasi."
        );
      }

      setIsModalOpen(false);
      setSelectedDonation(null);
      setAdminNote("");

      await fetchDonations(false);
    } catch (error) {
      console.error("Update donation status error:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memperbarui donasi."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRefresh = async () => {
    if (refreshing || busy) return;

    setRefreshing(true);
    await fetchDonations(false);
  };

  const resetFilters = () => {
    setSearch("");
    setFilter("Semua");
    setMethodFilter("Semua");
  };

  const adminInitial =
    adminName.trim().charAt(0).toUpperCase() || "A";

  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        id="admin-sidebar"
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
          aria-label="Navigasi admin"
          className="flex-1 space-y-7 overflow-y-auto px-4 py-7"
        >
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
                      aria-current={active ? "page" : undefined}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a] ${
                        active
                          ? "bg-[#d8b76a] text-[#102f26] shadow-sm"
                          : "text-white/75 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon size={18} strokeWidth={1.9} />
                      <span>{item.label}</span>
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
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <ExternalLink size={17} />
            <span>Lihat Website</span>
          </Link>

          <form action="/admin/logout" method="POST">
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
            >
              <span className="text-lg leading-none">↪</span>
              <span>Keluar dari Admin</span>
            </button>
          </form>

          <p className="mt-4 border-t border-white/10 pt-4 text-[10px] text-white/35">
            © 2026 Cakrawala Garda Indonesia
          </p>
        </div>
      </aside>

      <section className="min-w-0 lg:pl-72">
        <div className="mx-auto max-w-[1440px] space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          {/* Header */}
          <header className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka menu navigasi"
                aria-expanded={sidebarOpen}
                aria-controls="admin-sidebar"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#e5e8e2] bg-white text-[#153f32] transition hover:bg-[#f4f6f3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18d42] lg:hidden"
              >
                <Menu size={21} />
              </button>

              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                  Administrator Panel
                </p>
                <h1 className="mt-1 text-xl font-bold text-[#153f32] sm:text-2xl">
                  Data Donasi
                </h1>
              </div>
            </div>

            {/* Profil administrator dengan foto profil terbaru */}
            <div className="flex min-w-0 shrink-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#153f32] text-sm font-bold uppercase text-[#d8b76a]">
                {adminAvatarUrl ? (
                  <img
                    src={adminAvatarUrl}
                    alt={`Foto profil ${adminName}`}
                    className="h-full w-full object-cover"
                    onError={() => setAdminAvatarUrl(null)}
                  />
                ) : (
                  adminInitial
                )}
              </div>

              <div className="hidden min-w-0 sm:block">
                <p className="max-w-[200px] truncate text-sm font-bold text-[#153f32]">
                  {adminName}
                </p>
                <p className="text-xs text-[#929b94]">{adminRole}</p>
              </div>
            </div>
          </header>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-red-800"
            >
              <CircleAlert size={19} className="mt-0.5 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">
                  Terjadi Kesalahan
                </p>
                <p className="mt-1 break-words text-xs leading-5">
                  {errorMessage}
                </p>
              </div>

              <button
                type="button"
                onClick={() => fetchDonations()}
                className="shrink-0 text-xs font-semibold underline"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {/* Ringkasan */}
          <section className="flex flex-col justify-between gap-5 rounded-2xl border border-[#e5e8e2] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                Administrator
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#153f32] sm:text-3xl">
                Ringkasan Donasi
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b756f]">
                Pantau transaksi donasi, periksa bukti pembayaran,
                dan verifikasi donasi yang diterima yayasan.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading || refreshing || busy}
              className={`${buttonClass} shrink-0 border border-[#e5e8e2] bg-[#f7f7f2] text-[#153f32] hover:bg-[#edf2ed]`}
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Perbarui Data
            </button>
          </section>

          {/* Statistik */}
          <section
            aria-label="Statistik donasi"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatCard
              label="Donasi Terkumpul"
              value={loading ? "..." : formatRupiah(totalCollected)}
              note="Total pembayaran terverifikasi"
              icon={<Wallet size={19} />}
              iconClass="bg-[#edf2ed] text-[#153f32]"
              valueClass="text-xl sm:text-2xl"
            />

            <StatCard
              label="Total Transaksi"
              value={loading ? "..." : donations.length}
              note="Seluruh transaksi donasi"
              icon={<CreditCard size={19} />}
              iconClass="bg-[#edf2ed] text-[#153f32]"
            />

            <StatCard
              label="Menunggu Verifikasi"
              value={loading ? "..." : pendingCount}
              note={`${pendingPaymentCount} transaksi belum membayar`}
              icon={<Clock3 size={19} />}
              iconClass="bg-amber-50 text-amber-700"
            />

            <StatCard
              label="Donasi Berhasil"
              value={loading ? "..." : successfulDonations.length}
              note={`${rejectedCount} transaksi ditolak`}
              icon={<CheckCircle2 size={19} />}
              iconClass="bg-green-50 text-green-700"
            />
          </section>

          {/* Metode pembayaran */}
          <section
            aria-label="Ringkasan metode pembayaran"
            className="grid gap-4 md:grid-cols-2"
          >
            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[#6b756f]">
                    Metode Pembayaran
                  </p>
                  <h3 className="mt-1 text-base font-bold text-[#153f32]">
                    Transfer BRI
                  </h3>
                </div>

                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf2ed] text-[#153f32]">
                  <Building2 size={21} />
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold text-[#153f32]">
                {loading ? "..." : briCount}
              </p>

              <p className="mt-1 text-xs text-[#8a948d]">
                Transaksi menggunakan transfer bank BRI
              </p>
            </div>

            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[#6b756f]">
                    Metode Pembayaran
                  </p>
                  <h3 className="mt-1 text-base font-bold text-[#153f32]">
                    QRIS
                  </h3>
                </div>

                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf2ed] text-[#153f32]">
                  <CreditCard size={21} />
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold text-[#153f32]">
                {loading ? "..." : qrisCount}
              </p>

              <p className="mt-1 text-xs text-[#8a948d]">
                Transaksi menggunakan pembayaran QRIS
              </p>
            </div>
          </section>

          {/* Riwayat transaksi */}
          <section className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm">
            <div className="border-b border-[#e5e8e2] px-5 py-5 sm:px-7">
              <div>
                <h2 className="text-base font-bold text-[#153f32]">
                  Riwayat Transaksi Donasi
                </h2>

                <p className="mt-1 text-sm text-[#6b756f]">
                  Data transaksi donasi yang tersimpan di database.
                </p>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <div className="relative min-w-0">
                  <Search
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9ca59e]"
                  />

                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Cari nama, kode donasi..."
                    aria-label="Cari donatur"
                    className={`${inputClass} pl-11`}
                  />
                </div>

                <select
                  value={filter}
                  onChange={(event) =>
                    setFilter(event.target.value as FilterStatus)
                  }
                  aria-label="Filter status donasi"
                  className={inputClass}
                >
                  <option value="Semua">Semua Status</option>
                  <option value="pending_payment">
                    Menunggu Pembayaran
                  </option>
                  <option value="pending_verification">
                    Menunggu Verifikasi
                  </option>
                  <option value="paid">Berhasil</option>
                  <option value="rejected">Ditolak</option>
                </select>

                <select
                  value={methodFilter}
                  onChange={(event) =>
                    setMethodFilter(event.target.value as FilterMethod)
                  }
                  aria-label="Filter metode pembayaran"
                  className={inputClass}
                >
                  <option value="Semua">Semua Metode</option>
                  <option value="bri">Transfer BRI</option>
                  <option value="qris">QRIS</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
                <LoaderCircle
                  size={32}
                  className="animate-spin text-[#153f32]"
                />
                <p className="mt-4 text-sm font-medium text-[#526157]">
                  Memuat data donasi...
                </p>
              </div>
            ) : filteredDonations.length > 0 ? (
              <>
                {/* Tabel desktop */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[900px] text-left">
                    <thead className="bg-[#f8f9f6]">
                      <tr className="text-xs font-semibold text-[#6b756f]">
                        <th scope="col" className="px-6 py-4">
                          Donatur
                        </th>
                        <th scope="col" className="px-5 py-4">
                          Nominal
                        </th>
                        <th scope="col" className="px-5 py-4">
                          Metode
                        </th>
                        <th scope="col" className="px-5 py-4">
                          Tanggal
                        </th>
                        <th scope="col" className="px-5 py-4">
                          Status
                        </th>
                        <th scope="col" className="px-6 py-4 text-right">
                          Aksi
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#edf0eb]">
                      {filteredDonations.map((donation) => (
                        <tr
                          key={donation.id}
                          className="transition hover:bg-[#fcfcfa]"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] text-sm font-bold text-[#153f32]">
                                {donation.is_anonymous
                                  ? "A"
                                  : (
                                      donation.donor_name
                                        ?.trim()
                                        .charAt(0) || "?"
                                    ).toUpperCase()}
                              </div>

                              <div className="min-w-0">
                                <p className="break-words text-sm font-bold text-[#153f32]">
                                  {donation.is_anonymous
                                    ? "Donatur Anonim"
                                    : donation.donor_name}
                                </p>

                                <p className="mt-1 break-all text-xs text-[#8a948d]">
                                  {donation.donation_code}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <p className="whitespace-nowrap text-sm font-bold text-[#153f32]">
                              {formatRupiah(Number(donation.amount))}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-sm text-[#526157]">
                            {getMethodLabel(donation.payment_method)}
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-sm text-[#6b756f]">
                            {formatDate(donation.created_at)}
                          </td>

                          <td className="px-5 py-4">
                            <StatusBadge
                              status={donation.payment_status}
                            />
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => openDetail(donation)}
                                className={`${buttonClass} min-h-10 rounded-lg bg-[#edf2ed] px-4 py-2 text-xs text-[#153f32] hover:bg-[#dfe9df]`}
                              >
                                Detail
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Kartu mobile */}
                <div className="grid gap-3 p-4 md:hidden">
                  {filteredDonations.map((donation) => (
                    <article
                      key={donation.id}
                      className="rounded-xl border border-[#e5e8e2] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] text-sm font-bold text-[#153f32]">
                            {donation.is_anonymous
                              ? "A"
                              : (
                                  donation.donor_name
                                    ?.trim()
                                    .charAt(0) || "?"
                                ).toUpperCase()}
                          </div>

                          <div className="min-w-0">
                            <p className="break-words text-sm font-bold text-[#153f32]">
                              {donation.is_anonymous
                                ? "Donatur Anonim"
                                : donation.donor_name}
                            </p>

                            <p className="break-all text-xs text-[#8a948d]">
                              {donation.donation_code}
                            </p>
                          </div>
                        </div>

                        <StatusBadge
                          status={donation.payment_status}
                        />
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#edf0eb] pt-3">
                        <div>
                          <p className="text-xs text-[#8a948d]">
                            Nominal
                          </p>
                          <p className="mt-1 break-words text-sm font-bold text-[#153f32]">
                            {formatRupiah(Number(donation.amount))}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#8a948d]">
                            Tanggal
                          </p>
                          <p className="mt-1 text-sm font-medium text-[#526157]">
                            {formatDate(donation.created_at)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#8a948d]">
                            Metode
                          </p>
                          <p className="mt-1 text-sm font-medium text-[#526157]">
                            {getMethodLabel(donation.payment_method)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#8a948d]">
                            Kode Donasi
                          </p>
                          <p className="mt-1 break-all text-sm font-medium text-[#526157]">
                            {donation.donation_code}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => openDetail(donation)}
                        className={`${buttonClass} mt-4 min-h-10 w-full rounded-lg bg-[#edf2ed] px-4 py-2 text-xs text-[#153f32] hover:bg-[#dfe9df]`}
                      >
                        Lihat Detail
                      </button>
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2ed] text-[#153f32]">
                  <Heart size={26} />
                </div>

                <h3 className="mt-4 font-semibold text-[#153f32]">
                  {donations.length === 0
                    ? "Belum Ada Transaksi Donasi"
                    : "Transaksi Tidak Ditemukan"}
                </h3>

                <p className="mt-1 text-sm text-[#6b756f]">
                  {donations.length === 0
                    ? "Transaksi donasi yang masuk akan ditampilkan di sini."
                    : "Coba ubah kata kunci atau filter pencarian."}
                </p>

                {donations.length > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 text-sm font-semibold text-[#153f32] underline underline-offset-4"
                  >
                    Reset Filter
                  </button>
                )}
              </div>
            )}

            <div className="border-t border-[#e5e8e2] px-5 py-4 text-xs text-[#8a948d] sm:px-6">
              Menampilkan {filteredDonations.length} dari{" "}
              {donations.length} transaksi
            </div>
          </section>
        </div>
      </section>

      {/* Modal detail transaksi */}
      {isModalOpen && selectedDonation && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#102f26]/60 p-3 backdrop-blur-sm sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDetail();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="donation-modal-title"
            aria-describedby="donation-modal-description"
            className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-xl overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-2xl sm:max-h-[calc(100dvh-2rem)]"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#e5e8e2] bg-white px-6 py-5 sm:px-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#b18d42]">
                  Manajemen Donasi
                </p>

                <h2
                  id="donation-modal-title"
                  className="mt-2 text-xl font-bold text-[#153f32]"
                >
                  Detail Transaksi
                </h2>

                <p
                  id="donation-modal-description"
                  className="mt-1 break-all text-sm text-[#6b756f]"
                >
                  {selectedDonation.donation_code}
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetail}
                disabled={busy}
                aria-label="Tutup dialog"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2f4f0] text-[#6b756f] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-6 p-6 sm:p-8">
              {/* Nominal */}
              <div className="rounded-2xl bg-[#f7f7f2] p-5">
                <p className="text-sm font-medium text-[#6b756f]">
                  Nominal Donasi
                </p>

                <p className="mt-2 break-words text-2xl font-bold text-[#153f32] sm:text-3xl">
                  {formatRupiah(Number(selectedDonation.amount))}
                </p>

                <div className="mt-3">
                  <StatusBadge
                    status={selectedDonation.payment_status}
                  />
                </div>
              </div>

              {/* Informasi donatur */}
              <div>
                <h3 className="mb-4 text-sm font-bold text-[#153f32]">
                  Informasi Donatur
                </h3>

                <dl className="space-y-4">
                  {[
                    [
                      "Nama Donatur",
                      selectedDonation.is_anonymous
                        ? "Donatur Anonim"
                        : selectedDonation.donor_name,
                    ],
                    [
                      "Email",
                      selectedDonation.is_anonymous
                        ? "Disembunyikan"
                        : selectedDonation.donor_email,
                    ],
                    [
                      "Nomor WhatsApp",
                      selectedDonation.is_anonymous
                        ? "Disembunyikan"
                        : selectedDonation.donor_whatsapp ||
                          selectedDonation.donor_phone ||
                          "-",
                    ],
                    [
                      "Metode Pembayaran",
                      getMethodLabel(selectedDonation.payment_method),
                    ],
                    [
                      "Tanggal Transaksi",
                      formatDate(selectedDonation.created_at),
                    ],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex flex-col gap-1 border-b border-[#edf0eb] pb-3 sm:flex-row sm:justify-between sm:gap-5"
                    >
                      <dt className="shrink-0 text-xs font-medium text-[#8a948d]">
                        {label}
                      </dt>

                      <dd className="break-words text-sm font-semibold text-[#26332e] sm:text-right">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Pesan donatur */}
              {selectedDonation.message && (
                <div className="rounded-2xl border border-[#e5e8e2] p-5">
                  <h3 className="text-sm font-bold text-[#153f32]">
                    Pesan Donatur
                  </h3>

                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-[#526157]">
                    {selectedDonation.message}
                  </p>
                </div>
              )}

              {/* Bukti pembayaran */}
              <div className="rounded-2xl border border-[#e5e8e2] p-5">
                <h3 className="text-sm font-bold text-[#153f32]">
                  Bukti Pembayaran
                </h3>

                {selectedDonation.proof_signed_url ? (
                  <div className="mt-3 space-y-3">
                    {selectedDonation.proof_path?.toLowerCase().endsWith(
                      ".pdf"
                    ) ? (
                      <div className="flex items-center gap-3 rounded-xl bg-[#f7f7f2] p-4">
                        <FileText
                          size={28}
                          className="shrink-0 text-[#153f32]"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#153f32]">
                            Dokumen Bukti Pembayaran
                          </p>
                          <p className="mt-1 text-xs text-[#8a948d]">
                            File PDF
                          </p>
                        </div>
                      </div>
                    ) : (
                      <a
                        href={selectedDonation.proof_signed_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block overflow-hidden rounded-xl border border-[#e5e8e2] bg-[#f7f7f2]"
                      >
                        <img
                          src={selectedDonation.proof_signed_url}
                          alt="Bukti pembayaran donasi"
                          className="max-h-80 w-full object-contain"
                        />
                      </a>
                    )}

                    <a
                      href={selectedDonation.proof_signed_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold text-[#153f32] transition hover:bg-[#dfe9df]"
                    >
                      <Eye size={15} />
                      Lihat Bukti Pembayaran
                      <ExternalLink size={13} />
                    </a>
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl bg-amber-50 p-4">
                    <p className="text-sm font-medium text-amber-800">
                      Bukti pembayaran belum tersedia.
                    </p>
                    <p className="mt-1 text-xs leading-5 text-amber-700">
                      Donasi ini belum memiliki file bukti pembayaran
                      yang dapat ditampilkan.
                    </p>
                  </div>
                )}
              </div>

              {/* Catatan admin */}
              <div>
                <label
                  htmlFor="admin-note"
                  className="mb-2 block text-sm font-bold text-[#153f32]"
                >
                  Catatan Administrator
                </label>

                <textarea
                  id="admin-note"
                  rows={3}
                  value={adminNote}
                  onChange={(event) =>
                    setAdminNote(event.target.value)
                  }
                  maxLength={2000}
                  disabled={
                    busy ||
                    ![
                      "pending_payment",
                      "pending_verification",
                    ].includes(selectedDonation.payment_status)
                  }
                  placeholder="Tambahkan catatan verifikasi atau alasan penolakan..."
                  className={inputClass}
                />

                <p className="mt-1 text-right text-xs text-[#8a948d]">
                  {adminNote.length}/2000
                </p>

                {selectedDonation.admin_notes &&
                  selectedDonation.payment_status !==
                    "pending_verification" &&
                  selectedDonation.payment_status !==
                    "pending_payment" && (
                    <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-[#6b756f]">
                      Catatan sebelumnya: {selectedDonation.admin_notes}
                    </p>
                  )}
              </div>

              {/* Riwayat verifikasi */}
              {(selectedDonation.reviewed_at ||
                selectedDonation.verified_at) && (
                <div className="rounded-xl bg-[#f7f7f2] p-4">
                  <p className="text-xs font-bold text-[#153f32]">
                    Informasi Pemeriksaan
                  </p>

                  {selectedDonation.reviewed_at && (
                    <p className="mt-2 text-xs text-[#6b756f]">
                      Diperiksa pada:{" "}
                      {formatDate(selectedDonation.reviewed_at)}
                    </p>
                  )}

                  {selectedDonation.verified_at && (
                    <p className="mt-1 text-xs text-[#6b756f]">
                      Diverifikasi pada:{" "}
                      {formatDate(selectedDonation.verified_at)}
                    </p>
                  )}
                </div>
              )}

              {/* Aksi */}
              <div className="flex flex-col gap-3 border-t border-[#e5e8e2] pt-5">
                {selectedDonation.payment_status ===
                  "pending_verification" && (
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => updateStatus("rejected")}
                      className={`${buttonClass} flex-1 border border-red-200 text-red-600 hover:bg-red-50`}
                    >
                      {busy ? (
                        <LoaderCircle
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <CircleAlert size={16} />
                      )}
                      Tolak Donasi
                    </button>

                    <button
                      type="button"
                      disabled={
                        busy ||
                        !selectedDonation.proof_path ||
                        !selectedDonation.proof_signed_url
                      }
                      onClick={() => updateStatus("paid")}
                      className={`${buttonClass} flex-1 bg-[#153f32] text-white hover:bg-[#102f26]`}
                    >
                      {busy ? (
                        <LoaderCircle
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      Verifikasi Pembayaran
                    </button>
                  </div>
                )}

                {selectedDonation.payment_status ===
                  "pending_payment" && (
                  <p className="rounded-xl bg-gray-50 p-4 text-xs leading-5 text-gray-600">
                    Donasi ini masih berstatus menunggu pembayaran.
                    Verifikasi baru dapat dilakukan setelah bukti
                    pembayaran tersedia.
                  </p>
                )}

                {selectedDonation.payment_status === "paid" && (
                  <p className="rounded-xl bg-green-50 p-4 text-xs leading-5 text-green-700">
                    Pembayaran donasi ini sudah berhasil diverifikasi.
                  </p>
                )}

                {selectedDonation.payment_status === "rejected" && (
                  <p className="rounded-xl bg-red-50 p-4 text-xs leading-5 text-red-700">
                    Donasi ini telah ditolak.
                  </p>
                )}

                <button
                  type="button"
                  onClick={closeDetail}
                  disabled={busy}
                  className={`${buttonClass} w-full border border-[#e5e8e2] bg-white text-[#526157] hover:bg-[#f7f7f2]`}
                >
                  Tutup Detail
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
