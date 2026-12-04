
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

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
    phone: "081234567804",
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

type FilterStatus = "Semua" | Donation["status"];

const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function AdminDonationsPage() {
  const [donations, setDonations] = useState(initialDonations);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterStatus>("Semua");
  const [methodFilter, setMethodFilter] = useState("Semua");
  const [selectedDonation, setSelectedDonation] =
    useState<Donation | null>(null);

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

  const filteredDonations = useMemo(() => {
    const keyword = search.toLowerCase();

    return donations.filter((item) => {
      const matchesSearch =
        item.donor.toLowerCase().includes(keyword) ||
        item.email.toLowerCase().includes(keyword);

      const matchesStatus =
        filter === "Semua" || item.status === filter;

      const matchesMethod =
        methodFilter === "Semua" || item.method === methodFilter;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [donations, search, filter, methodFilter]);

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
    if (window.confirm("Yakin ingin menghapus data donasi ini?")) {
      setDonations((current) =>
        current.filter((item) => item.id !== id)
      );
      setSelectedDonation(null);
    }
  };

  const statusStyle = (status: Donation["status"]) => {
    if (status === "Berhasil") {
      return "bg-green-50 text-green-700";
    }

    if (status === "Ditolak") {
      return "bg-red-50 text-red-700";
    }

    return "bg-amber-50 text-amber-700";
  };

  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      <div className="container py-10">
        <div className="grid gap-8 lg:grid-cols-[250px_1fr]">

          {/* SIDEBAR */}
          <aside className="h-fit rounded-2xl border border-[#e5e8e2] bg-white p-5">
            <div className="mb-7 border-b border-[#e5e8e2] pb-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#b18d42]">
                Administrator
              </p>
              <h2 className="mt-2 text-xl font-bold text-[#153f32]">
                Panel Admin
              </h2>
              <p className="mt-1 text-xs text-[#6b756f]">
                Cakrawala Garda Indonesia
              </p>
            </div>

            <nav className="space-y-2 text-sm">
              <Link href="/admin/dashboard" className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2]">
                Dashboard
              </Link>
              <Link href="/admin/program" className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2]">
                Kelola Program
              </Link>
              <Link href="/admin/kegiatan" className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2]">
                Kelola Kegiatan
              </Link>
              <Link href="/admin/berita" className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2]">
                Kelola Berita
              </Link>
              <Link href="/admin/galeri" className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2]">
                Kelola Galeri
              </Link>
              <Link href="/admin/anggota" className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2]">
                Data Anggota
              </Link>
              <Link href="/admin/donasi" className="block rounded-lg bg-[#153f32] px-4 py-3 font-semibold text-white">
                Data Donasi
              </Link>
              <div className="my-4 border-t border-[#e5e8e2]" />
              <Link href="/admin/login" className="block rounded-lg px-4 py-3 text-red-600 hover:bg-red-50">
                Keluar
              </Link>
            </nav>
          </aside>

          {/* MAIN CONTENT */}
          <section className="min-w-0 space-y-7">

            {/* HEADER */}
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-[#b18d42]">
                Manajemen Donasi
              </p>
              <h1 className="mt-2 text-3xl font-bold text-[#153f32]">
                Data Donasi
              </h1>
              <p className="mt-2 text-sm leading-7 text-[#6b756f]">
                Pantau transaksi, periksa pembayaran, dan kelola donasi
                yang diterima yayasan.
              </p>
            </div>

            {/* STATISTICS */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5">
                <p className="text-sm text-[#6b756f]">Total Donasi Terkumpul</p>
                <p className="mt-3 text-2xl font-bold text-[#153f32]">
                  {formatRupiah(totalCollected)}
                </p>
              </div>

              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5">
                <p className="text-sm text-[#6b756f]">Total Transaksi</p>
                <p className="mt-3 text-3xl font-bold text-[#153f32]">
                  {donations.length}
                </p>
              </div>

              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5">
                <p className="text-sm text-[#6b756f]">Menunggu Verifikasi</p>
                <p className="mt-3 text-3xl font-bold text-amber-600">
                  {pendingCount}
                </p>
              </div>

              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5">
                <p className="text-sm text-[#6b756f]">Donasi Berhasil</p>
                <p className="mt-3 text-3xl font-bold text-green-700">
                  {successfulDonations.length}
                </p>
              </div>
            </div>

            {/* PAYMENT METHOD SUMMARY */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[#6b756f]">
                      Metode Pembayaran
                    </p>
                    <h3 className="mt-1 font-bold text-[#153f32]">
                      Transfer Manual
                    </h3>
                  </div>
                  <span className="rounded-xl bg-[#edf2ed] p-3 text-xl">
                    🏦
                  </span>
                </div>
                <p className="mt-5 text-2xl font-bold text-[#153f32]">
                  {donations.filter((item) => item.method === "Transfer Manual").length}
                </p>
                <p className="mt-1 text-xs text-[#6b756f]">
                  Transaksi menggunakan transfer bank
                </p>
              </div>

              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[#6b756f]">
                      Metode Pembayaran
                    </p>
                    <h3 className="mt-1 font-bold text-[#153f32]">
                      Midtrans
                    </h3>
                  </div>
                  <span className="rounded-xl bg-[#edf2ed] p-3 text-xl">
                    💳
                  </span>
                </div>
                <p className="mt-5 text-2xl font-bold text-[#153f32]">
                  {donations.filter((item) => item.method === "Midtrans").length}
                </p>
                <p className="mt-1 text-xs text-[#6b756f]">
                  Transaksi melalui payment gateway
                </p>
              </div>
            </div>

            {/* DONATION TABLE */}
            <div className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white">
              <div className="space-y-4 border-b border-[#e5e8e2] p-6">
                <div>
                  <h2 className="font-bold text-[#153f32]">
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
                    placeholder="Cari nama atau email..."
                    className="rounded-lg border border-[#e5e8e2] px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                  />

                  <select
                    value={filter}
                    onChange={(e) =>
                      setFilter(e.target.value as FilterStatus)
                    }
                    className="rounded-lg border border-[#e5e8e2] bg-white px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                  >
                    <option value="Semua">Semua Status</option>
                    <option value="Menunggu">Menunggu</option>
                    <option value="Berhasil">Berhasil</option>
                    <option value="Ditolak">Ditolak</option>
                  </select>

                  <select
                    value={methodFilter}
                    onChange={(e) => setMethodFilter(e.target.value)}
                    className="rounded-lg border border-[#e5e8e2] bg-white px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                  >
                    <option value="Semua">Semua Metode</option>
                    <option value="Transfer Manual">Transfer Manual</option>
                    <option value="Midtrans">Midtrans</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-[#f7f7f2] text-xs uppercase tracking-wide text-[#6b756f]">
                    <tr>
                      <th className="px-6 py-4">Donatur</th>
                      <th className="px-6 py-4">Nominal</th>
                      <th className="px-6 py-4">Metode</th>
                      <th className="px-6 py-4">Tanggal</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Aksi</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#e5e8e2]">
                    {filteredDonations.map((donation) => (
                      <tr key={donation.id}>
                        <td className="px-6 py-5">
                          <p className="font-semibold text-[#153f32]">
                            {donation.donor}
                          </p>
                          <p className="mt-1 text-xs text-[#6b756f]">
                            {donation.email}
                          </p>
                        </td>

                        <td className="px-6 py-5 font-semibold text-[#153f32]">
                          {formatRupiah(donation.amount)}
                        </td>

                        <td className="px-6 py-5 text-[#6b756f]">
                          {donation.method}
                        </td>

                        <td className="px-6 py-5 text-[#6b756f]">
                          {donation.date}
                        </td>

                        <td className="px-6 py-5">
                          <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(donation.status)}`}>
                            {donation.status}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <button
                            onClick={() => setSelectedDonation(donation)}
                            className="rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold text-[#153f32] hover:bg-[#dfe9df]"
                          >
                            Detail
                          </button>
                        </td>
                      </tr>
                    ))}

                    {filteredDonations.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-[#6b756f]">
                          Tidak ada transaksi yang sesuai.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* DONATION DETAIL MODAL */}
      {selectedDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#b18d42]">
                  Detail Transaksi
                </p>
                <h2 className="mt-2 text-xl font-bold text-[#153f32]">
                  Informasi Donasi
                </h2>
              </div>

              <button
                onClick={() => setSelectedDonation(null)}
                className="text-2xl text-[#6b756f] hover:text-red-600"
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            <div className="rounded-xl bg-[#f7f7f2] p-5">
              <p className="text-sm text-[#6b756f]">Nominal Donasi</p>
              <p className="mt-2 text-3xl font-bold text-[#153f32]">
                {formatRupiah(selectedDonation.amount)}
              </p>
              <span className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(selectedDonation.status)}`}>
                {selectedDonation.status}
              </span>
            </div>

            <div className="my-6 space-y-4">
              {[
                ["Nama Donatur", selectedDonation.donor],
                ["Email", selectedDonation.email],
                ["Nomor WhatsApp", selectedDonation.phone],
                ["Program", selectedDonation.program],
                ["Metode Pembayaran", selectedDonation.method],
                ["Tanggal Transaksi", selectedDonation.date],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col gap-1 border-b border-[#e5e8e2] pb-3 sm:flex-row sm:justify-between">
                  <span className="text-sm text-[#6b756f]">{label}</span>
                  <span className="text-sm font-semibold text-[#26332e] sm:text-right">
                    {value}
                  </span>
                </div>
              ))}
            </div>

            {/* PAYMENT PROOF */}
            <div className="rounded-xl border border-[#e5e8e2] p-5">
              <h3 className="text-sm font-bold text-[#153f32]">
                Bukti Pembayaran
              </h3>

              {selectedDonation.method === "Transfer Manual" ? (
                <div className="mt-3 rounded-lg bg-[#f7f7f2] p-4">
                  <p className="text-sm text-[#6b756f]">
                    {selectedDonation.proof}
                  </p>
                  <p className="mt-2 text-xs text-[#6b756f]">
                    Tampilan bukti transfer akan tersedia setelah integrasi
                    Supabase Storage.
                  </p>
                </div>
              ) : (
                <div className="mt-3 rounded-lg bg-[#edf2ed] p-4">
                  <p className="text-sm font-semibold text-[#153f32]">
                    Pembayaran melalui Midtrans
                  </p>
                  <p className="mt-1 text-xs text-[#6b756f]">
                    Status transaksi nantinya diperbarui melalui notifikasi
                    pembayaran Midtrans.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-7 flex flex-wrap justify-between gap-3 border-t border-[#e5e8e2] pt-6">
              <button
                onClick={() => handleDelete(selectedDonation.id)}
                className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100"
              >
                Hapus Data
              </button>

              {selectedDonation.method === "Transfer Manual" &&
                selectedDonation.status === "Menunggu" && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => updateStatus(selectedDonation.id, "Berhasil")}
                      className="rounded-lg bg-[#153f32] px-4 py-3 text-sm font-semibold text-white hover:bg-[#102f26]"
                    >
                      Verifikasi
                    </button>

                    <button
                      onClick={() => updateStatus(selectedDonation.id, "Ditolak")}
                      className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100"
                    >
                      Tolak
                    </button>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
