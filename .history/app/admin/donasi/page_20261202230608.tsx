
"use client";

import { useEffect, useMemo, useState } from "react";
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
} from "lucide-react";

type Donation = {
  id: number;
  donor: string;
  email: string;
  phone: string;
  amount: number;
  method: "Transfer Manual" | "Midtrans";
  date: string;
  program: string;
  status: "Menunggu" | "Berhasil" | "Ditolak";
  proof: string;
};

type FilterStatus = "Semua" | Donation["status"];

const initialDonations: Donation[] = [
  {
    id: 1,
    donor: "Andi Pratama",
    email: "andi@email.com",
    phone: "081234567801",
    amount: 100000,
    method: "Transfer Manual",
    date: "2026-11-18",
    program: "Donasi Umum",
    status: "Menunggu",
    proof: "Bukti transfer belum tersedia",
  },
  {
    id: 2,
    donor: "Siti Rahma",
    email: "siti@email.com",
    phone: "081234567802",
    amount: 250000,
    method: "Midtrans",
    date: "2026-11-19",
    program: "Bantuan Pendidikan",
    status: "Berhasil",
    proof: "-",
  },
  {
    id: 3,
    donor: "Budi Santoso",
    email: "budi@email.com",
    phone: "081234567803",
    amount: 50000,
    method: "Transfer Manual",
    date: "2026-11-19",
    program: "Donasi Umum",
    status: "Menunggu",
    proof: "Bukti transfer belum tersedia",
  },
  {
    id: 4,
    donor: "Dewi Lestari",
    email: "dewi@email.com",
    phone: "085612345678",
    amount: 500000,
    method: "Midtrans",
    date: "2026-11-20",
    program: "Bantuan Kemanusiaan",
    status: "Berhasil",
    proof: "-",
  },
  {
    id: 5,
    donor: "Rizky Maulana",
    email: "rizky@email.com",
    phone: "081234567805",
    amount: 100000,
    method: "Transfer Manual",
    date: "2026-11-20",
    program: "Pemberdayaan UMKM",
    status: "Ditolak",
    proof: "Bukti transfer belum tersedia",
  },
];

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
];

const inputClass =
  "w-full rounded-xl border border-[#e5e8e2] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#9ca59e] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10";

const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

function StatusBadge({ status }: { status: Donation["status"] }) {
  const styles: Record<Donation["status"], string> = {
    Menunggu: "bg-amber-50 text-amber-700",
    Berhasil: "bg-green-50 text-green-700",
    Ditolak: "bg-red-50 text-red-600",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${styles[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export default function AdminDonationsPage() {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [donations, setDonations] = useState(initialDonations);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterStatus>("Semua");
  const [methodFilter, setMethodFilter] = useState("Semua");
  const [selectedDonation, setSelectedDonation] =
    useState<Donation | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Identitas administrator
  const [adminName, setAdminName] = useState("Administrator");
  const [adminRole, setAdminRole] = useState("Admin Yayasan");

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

  const successfulDonations = donations.filter(
    (item) => item.status === "Berhasil"
  );

  const totalCollected = successfulDonations.reduce(
    (total, item) => total + item.amount,
    0
  );

  const pendingCount = donations.filter(
    (item) => item.status === "Menunggu"
  ).length;

  const manualCount = donations.filter(
    (item) => item.method === "Transfer Manual"
  ).length;

  const midtransCount = donations.filter(
    (item) => item.method === "Midtrans"
  ).length;

  const filteredDonations = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return donations.filter((item) => {
      const matchesSearch =
        item.donor.toLowerCase().includes(keyword) ||
        item.email.toLowerCase().includes(keyword) ||
        item.phone.includes(keyword);

      const matchesStatus =
        filter === "Semua" || item.status === filter;

      const matchesMethod =
        methodFilter === "Semua" || item.method === methodFilter;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [donations, search, filter, methodFilter]);

  const openDetail = (donation: Donation) => {
    setSelectedDonation(donation);
    setIsModalOpen(true);
  };

  const updateStatus = (
    id: number,
    status: Donation["status"]
  ) => {
    setDonations((current) =>
      current.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );

    setSelectedDonation((current) =>
      current?.id === id ? { ...current, status } : current
    );
  };

  const handleDelete = (id: number) => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus data donasi ini?"
    );

    if (!confirmed) return;

    setDonations((current) =>
      current.filter((item) => item.id !== id)
    );

    setIsModalOpen(false);
    setSelectedDonation(null);
  };

  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      {/* SIDEBAR OVERLAY MOBILE */}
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
                      className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition ${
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

        {/* SIDEBAR FOOTER */}
        <div className="border-t border-white/10 p-5">
          <Link
            href="/"
            target="_blank"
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

      {/* MAIN CONTENT */}
      <section className="min-w-0 lg:pl-72">
        <div className="mx-auto max-w-[1440px] space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">

          {/* HEADER */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#e5e8e2] bg-white text-[#153f32] transition hover:bg-[#f4f6f3] lg:hidden"
                aria-label="Buka menu"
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

            {/* IDENTITAS ADMINISTRATOR */}
            <div className="flex min-w-0 shrink-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#153f32] text-sm font-bold uppercase text-[#d8b76a]">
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
          </div>

          {/* PAGE HEADER */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#e5e8e2] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                Administrator
              </p>

              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#153f32] sm:text-3xl">
                Ringkasan Donasi
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#6b756f]">
                Pantau transaksi, periksa pembayaran, dan kelola donasi yang
                diterima yayasan.
              </p>
            </div>

            <div className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl border border-[#e5e8e2] bg-[#f7f7f2] px-5 py-3 text-sm font-semibold text-[#153f32]">
              {donations.length} Transaksi
            </div>
          </div>

          {/* STATISTICS */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#6b756f]">
                  Donasi Terkumpul
                </p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf2ed] text-lg text-[#153f32]">
                  Rp
                </span>
              </div>

              <p className="mt-4 text-2xl font-bold text-[#153f32]">
                {formatRupiah(totalCollected)}
              </p>

              <p className="mt-1 text-xs text-[#8a948d]">
                Total pembayaran berhasil
              </p>
            </div>

            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#6b756f]">
                  Total Transaksi
                </p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf2ed] text-lg text-[#153f32]">
                  ◫
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-[#153f32]">
                {donations.length}
              </p>

              <p className="mt-1 text-xs text-[#8a948d]">
                Seluruh transaksi donasi
              </p>
            </div>

            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#6b756f]">
                  Menunggu Verifikasi
                </p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-700">
                  ◷
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-[#153f32]">
                {pendingCount}
              </p>

              <p className="mt-1 text-xs text-[#8a948d]">
                Transaksi perlu diperiksa
              </p>
            </div>

            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#6b756f]">
                  Donasi Berhasil
                </p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-lg text-green-700">
                  ✓
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-[#153f32]">
                {successfulDonations.length}
              </p>

              <p className="mt-1 text-xs text-[#8a948d]">
                Transaksi telah diterima
              </p>
            </div>
          </div>

          {/* PAYMENT METHOD SUMMARY */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#6b756f]">
                    Metode Pembayaran
                  </p>

                  <h3 className="mt-1 text-base font-bold text-[#153f32]">
                    Transfer Manual
                  </h3>
                </div>

                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf2ed] text-xl text-[#153f32]">
                  🏦
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold text-[#153f32]">
                {manualCount}
              </p>

              <p className="mt-1 text-xs text-[#8a948d]">
                Transaksi menggunakan transfer bank
              </p>
            </div>

            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#6b756f]">
                    Metode Pembayaran
                  </p>

                  <h3 className="mt-1 text-base font-bold text-[#153f32]">
                    Midtrans
                  </h3>
                </div>

                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf2ed] text-xl text-[#153f32]">
                  💳
                </span>
              </div>

              <p className="mt-5 text-3xl font-bold text-[#153f32]">
                {midtransCount}
              </p>

              <p className="mt-1 text-xs text-[#8a948d]">
                Transaksi melalui payment gateway
              </p>
            </div>
          </div>

          {/* DONATION LIST */}
          <div className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm">
            <div className="border-b border-[#e5e8e2] px-6 py-5 sm:px-7">
              <div className="flex flex-col justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-[#153f32]">
                    Riwayat Transaksi Donasi
                  </h2>

                  <p className="mt-1 text-sm text-[#6b756f]">
                    Daftar seluruh donasi yang masuk ke yayasan.
                  </p>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama, email, nomor..."
                    className={inputClass}
                  />

                  <select
                    value={filter}
                    onChange={(e) =>
                      setFilter(e.target.value as FilterStatus)
                    }
                    className={inputClass}
                  >
                    <option value="Semua">Semua Status</option>
                    <option value="Menunggu">Menunggu</option>
                    <option value="Berhasil">Berhasil</option>
                    <option value="Ditolak">Ditolak</option>
                  </select>

                  <select
                    value={methodFilter}
                    onChange={(e) => setMethodFilter(e.target.value)}
                    className={inputClass}
                  >
                    <option value="Semua">Semua Metode</option>
                    <option value="Transfer Manual">Transfer Manual</option>
                    <option value="Midtrans">Midtrans</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-[#f8f9f6]">
                  <tr className="text-xs font-semibold text-[#6b756f]">
                    <th className="px-6 py-4">Donatur</th>
                    <th className="px-5 py-4">Nominal</th>
                    <th className="px-5 py-4">Metode</th>
                    <th className="px-5 py-4">Tanggal</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Aksi</th>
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
                            {donation.donor.charAt(0)}
                          </div>

                          <div>
                            <p className="text-sm font-bold text-[#153f32]">
                              {donation.donor}
                            </p>

                            <p className="mt-1 text-xs text-[#8a948d]">
                              {donation.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-bold text-[#153f32]">
                          {formatRupiah(donation.amount)}
                        </p>

                        <p className="mt-1 text-xs text-[#8a948d]">
                          Transaksi #{String(donation.id).padStart(3, "0")}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-[#526157]">
                        {donation.method}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#6b756f]">
                        {donation.date}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={donation.status} />
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => openDetail(donation)}
                            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold text-[#153f32] transition hover:bg-[#dfe9df]"
                          >
                            Detail
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredDonations.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-16 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2ed] text-2xl text-[#153f32]">
                          ♡
                        </div>

                        <h3 className="mt-4 font-semibold text-[#153f32]">
                          Transaksi Tidak Ditemukan
                        </h3>

                        <p className="mt-1 text-sm text-[#6b756f]">
                          Coba ubah kata kunci atau filter pencarian.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[#e5e8e2] px-6 py-4 text-xs text-[#8a948d]">
              Menampilkan {filteredDonations.length} dari {donations.length}{" "}
              transaksi
            </div>
          </div>
        </div>
      </section>

      {/* DONATION DETAIL MODAL */}
      {isModalOpen && selectedDonation && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#102f26]/60 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* MODAL HEADER */}
            <div className="flex items-start justify-between border-b border-[#e5e8e2] px-6 py-5 sm:px-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#b18d42]">
                  Manajemen Donasi
                </p>

                <h2 className="mt-2 text-xl font-bold text-[#153f32]">
                  Detail Transaksi
                </h2>

                <p className="mt-1 text-sm text-[#6b756f]">
                  Informasi lengkap pembayaran donasi.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2f4f0] text-xl text-[#6b756f] transition hover:bg-red-50 hover:text-red-600"
              >
                ×
              </button>
            </div>

            {/* MODAL CONTENT */}
            <div className="space-y-6 p-6 sm:p-8">
              <div className="rounded-2xl bg-[#f7f7f2] p-5">
                <p className="text-sm font-medium text-[#6b756f]">
                  Nominal Donasi
                </p>

                <p className="mt-2 text-3xl font-bold text-[#153f32]">
                  {formatRupiah(selectedDonation.amount)}
                </p>

                <div className="mt-3">
                  <StatusBadge status={selectedDonation.status} />
                </div>
              </div>

              <div className="space-y-4">
                {[
                  ["Nama Donatur", selectedDonation.donor],
                  ["Email", selectedDonation.email],
                  ["Nomor WhatsApp", selectedDonation.phone],
                  ["Program", selectedDonation.program],
                  ["Metode Pembayaran", selectedDonation.method],
                  ["Tanggal Transaksi", selectedDonation.date],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex flex-col gap-1 border-b border-[#edf0eb] pb-3 sm:flex-row sm:justify-between"
                  >
                    <span className="text-xs font-medium text-[#8a948d]">
                      {label}
                    </span>

                    <span className="text-sm font-semibold text-[#26332e] sm:text-right">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              {/* PAYMENT PROOF */}
              <div className="rounded-2xl border border-[#e5e8e2] p-5">
                <h3 className="text-sm font-bold text-[#153f32]">
                  Bukti Pembayaran
                </h3>

                {selectedDonation.method === "Transfer Manual" ? (
                  <div className="mt-3 rounded-xl bg-[#f7f7f2] p-4">
                    <p className="text-sm font-medium text-[#526157]">
                      {selectedDonation.proof}
                    </p>

                    <p className="mt-2 text-xs leading-5 text-[#8a948d]">
                      Tampilan bukti transfer akan tersedia setelah integrasi
                      Supabase Storage.
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl bg-[#edf2ed] p-4">
                    <p className="text-sm font-semibold text-[#153f32]">
                      Pembayaran melalui Midtrans
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#6b756f]">
                      Status transaksi nantinya diperbarui melalui notifikasi
                      pembayaran Midtrans.
                    </p>
                  </div>
                )}
              </div>

              {/* MODAL ACTIONS */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#e5e8e2] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => handleDelete(selectedDonation.id)}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-red-50 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                >
                  Hapus Data
                </button>

                {selectedDonation.method === "Transfer Manual" &&
                  selectedDonation.status === "Menunggu" && (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <button
                        type="button"
                        onClick={() =>
                          updateStatus(selectedDonation.id, "Ditolak")
                        }
                        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Tolak
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updateStatus(selectedDonation.id, "Berhasil")
                        }
                        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26]"
                      >
                        Verifikasi
                      </button>
                    </div>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
