
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type MemberStatus = "Menunggu Persetujuan" | "Aktif" | "Ditolak";

type Member = {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  occupation: string;
  joinDate: string;
  status: MemberStatus;
};

const initialMembers: Member[] = [
  {
    id: 1,
    name: "Andi Pratama",
    email: "andi@email.com",
    phone: "081234567890",
    address: "Jakarta Selatan",
    occupation: "Mahasiswa",
    joinDate: "18 November 2026",
    status: "Menunggu Persetujuan",
  },
  {
    id: 2,
    name: "Siti Rahmawati",
    email: "siti@email.com",
    phone: "081298765432",
    address: "Depok, Jawa Barat",
    occupation: "Wiraswasta",
    joinDate: "17 November 2026",
    status: "Aktif",
  },
  {
    id: 3,
    name: "Budi Santoso",
    email: "budi@email.com",
    phone: "082112345678",
    address: "Bekasi, Jawa Barat",
    occupation: "Karyawan Swasta",
    joinDate: "15 November 2026",
    status: "Menunggu Persetujuan",
  },
  {
    id: 4,
    name: "Dewi Anggraini",
    email: "dewi@email.com",
    phone: "085612345678",
    address: "Tangerang, Banten",
    occupation: "Guru",
    joinDate: "12 November 2026",
    status: "Ditolak",
  },
];

const navigation = [
  { label: "Dashboard", href: "/admin/dashboard" },
  { label: "Kelola Program", href: "/admin/program" },
  { label: "Kelola Kegiatan", href: "/admin/kegiatan" },
  { label: "Kelola Berita", href: "/admin/berita" },
  { label: "Kelola Galeri", href: "/admin/galeri" },
  { label: "Data Anggota", href: "/admin/anggota" },
  { label: "Data Donasi", href: "/admin/donasi" },
];

const inputClass =
  "w-full rounded-xl border border-[#e5e8e2] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#9ca59e] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10";

function StatusBadge({ status }: { status: MemberStatus }) {
  const styles: Record<MemberStatus, string> = {
    "Menunggu Persetujuan": "bg-amber-50 text-amber-700",
    Aktif: "bg-green-50 text-green-700",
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

export default function AdminAnggotaPage() {
  const [members, setMembers] = useState(initialMembers);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const waitingCount = members.filter(
    (member) => member.status === "Menunggu Persetujuan"
  ).length;

  const activeCount = members.filter(
    (member) => member.status === "Aktif"
  ).length;

  const rejectedCount = members.filter(
    (member) => member.status === "Ditolak"
  ).length;

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        member.name.toLowerCase().includes(keyword) ||
        member.email.toLowerCase().includes(keyword) ||
        member.phone.includes(keyword);

      const matchesStatus =
        filterStatus === "Semua Status" ||
        member.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [members, search, filterStatus]);

  const openDetail = (member: Member) => {
    setSelectedMember(member);
    setIsModalOpen(true);
  };

  const updateStatus = (id: number, status: MemberStatus) => {
    setMembers((current) =>
      current.map((member) =>
        member.id === id ? { ...member, status } : member
      )
    );

    setSelectedMember((current) =>
      current?.id === id ? { ...current, status } : current
    );
  };

  const handleDelete = (id: number) => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus data anggota ini?"
    );

    if (!confirmed) return;

    setMembers((current) =>
      current.filter((member) => member.id !== id)
    );

    setIsModalOpen(false);
    setSelectedMember(null);
  };

  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-8">

          {/* SIDEBAR - SAMA DENGAN KELOLA PROGRAM */}
          <aside className="h-fit rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm">
            <div className="mb-6 border-b border-[#e5e8e2] pb-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                Administrator
              </p>

              <h2 className="mt-2 text-xl font-bold text-[#153f32]">
                Panel Admin
              </h2>

              <p className="mt-1 text-xs text-[#6b756f]">
                Cakrawala Garda Indonesia
              </p>
            </div>

            <nav className="space-y-1.5">
              {navigation.map((item) => {
                const active = item.href === "/admin/anggota";

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex min-h-11 items-center rounded-xl px-4 py-3 text-sm font-medium transition ${
                      active
                        ? "bg-[#153f32] !text-white shadow-sm"
                        : "text-[#59665e] hover:bg-[#f2f5f0] hover:text-[#153f32]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="my-4 border-t border-[#e5e8e2]" />

              <Link
                href="/admin/login"
                className="flex min-h-11 items-center rounded-xl px-4 py-3 text-sm font-medium !text-red-600 transition hover:bg-red-50"
              >
                Keluar
              </Link>
            </nav>
          </aside>

          {/* MAIN CONTENT */}
          <section className="min-w-0 space-y-7">

            {/* HEADER */}
            <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#e5e8e2] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                  Manajemen Keanggotaan
                </p>

                <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#153f32] sm:text-3xl">
                  Data Anggota
                </h1>

                <p className="mt-2 text-sm leading-6 text-[#6b756f]">
                  Kelola informasi, pendaftaran, dan status keanggotaan yayasan.
                </p>
              </div>

              <div className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-xl border border-[#e5e8e2] bg-[#f7f7f2] px-5 py-3 text-sm font-semibold text-[#153f32]">
                Total {members.length} Anggota
              </div>
            </div>

            {/* STATISTICS */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-[#6b756f]">
                    Total Anggota
                  </p>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf2ed] text-lg text-[#153f32]">
                    ♙
                  </span>
                </div>

                <p className="mt-4 text-3xl font-bold text-[#153f32]">
                  {members.length}
                </p>

                <p className="mt-1 text-xs text-[#8a948d]">
                  Seluruh pendaftar anggota
                </p>
              </div>

              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-[#6b756f]">
                    Menunggu Persetujuan
                  </p>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-700">
                    ◷
                  </span>
                </div>

                <p className="mt-4 text-3xl font-bold text-[#153f32]">
                  {waitingCount}
                </p>

                <p className="mt-1 text-xs text-[#8a948d]">
                  Perlu ditinjau administrator
                </p>
              </div>

              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-[#6b756f]">
                    Anggota Aktif
                  </p>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-lg text-green-700">
                    ✓
                  </span>
                </div>

                <p className="mt-4 text-3xl font-bold text-[#153f32]">
                  {activeCount}
                </p>

                <p className="mt-1 text-xs text-[#8a948d]">
                  Anggota yang disetujui
                </p>
              </div>

              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-[#6b756f]">
                    Ditolak
                  </p>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-lg text-red-600">
                    ×
                  </span>
                </div>

                <p className="mt-4 text-3xl font-bold text-[#153f32]">
                  {rejectedCount}
                </p>

                <p className="mt-1 text-xs text-[#8a948d]">
                  Pendaftaran tidak disetujui
                </p>
              </div>
            </div>

            {/* MEMBER LIST */}
            <div className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm">
              <div className="border-b border-[#e5e8e2] px-6 py-5 sm:px-7">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div>
                    <h2 className="text-base font-bold text-[#153f32]">
                      Daftar Anggota
                    </h2>

                    <p className="mt-1 text-sm text-[#6b756f]">
                      Informasi anggota yang mendaftar melalui website.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Cari nama, email, nomor..."
                      className={`${inputClass} sm:w-64`}
                    />

                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className={inputClass + " sm:w-52"}
                    >
                      <option>Semua Status</option>
                      <option>Menunggu Persetujuan</option>
                      <option>Aktif</option>
                      <option>Ditolak</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-[#f8f9f6]">
                    <tr className="text-xs font-semibold text-[#6b756f]">
                      <th className="px-6 py-4">Anggota</th>
                      <th className="px-5 py-4">Kontak</th>
                      <th className="px-5 py-4">Tanggal Daftar</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Aksi</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#edf0eb]">
                    {filteredMembers.map((member) => (
                      <tr
                        key={member.id}
                        className="transition hover:bg-[#fcfcfa]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] text-sm font-bold text-[#153f32]">
                              {member.name.charAt(0)}
                            </div>

                            <div>
                              <p className="text-sm font-bold text-[#153f32]">
                                {member.name}
                              </p>

                              <p className="mt-1 text-xs text-[#8a948d]">
                                {member.occupation}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm text-[#526157]">
                            {member.email}
                          </p>

                          <p className="mt-1 text-xs text-[#8a948d]">
                            {member.phone}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-[#6b756f]">
                          {member.joinDate}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={member.status} />
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openDetail(member)}
                              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold !text-[#153f32] transition hover:bg-[#dfe9df]"
                            >
                              Detail
                            </button>

                            {member.status === "Menunggu Persetujuan" && (
                              <button
                                type="button"
                                onClick={() => updateStatus(member.id, "Aktif")}
                                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#153f32] px-4 py-2 text-xs font-semibold !text-white transition hover:bg-[#102f26]"
                              >
                                Setujui
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDelete(member.id)}
                              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-red-50 px-4 py-2 text-xs font-semibold !text-red-600 transition hover:bg-red-100"
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {filteredMembers.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-16 text-center">
                          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2ed] text-2xl text-[#153f32]">
                            ♙
                          </div>

                          <h3 className="mt-4 font-semibold text-[#153f32]">
                            Data Anggota Tidak Ditemukan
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
                Menampilkan {filteredMembers.length} dari {members.length} anggota
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* DETAIL MODAL */}
      {isModalOpen && selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102f26]/60 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex items-start justify-between border-b border-[#e5e8e2] px-6 py-5 sm:px-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#b18d42]">
                  Manajemen Keanggotaan
                </p>

                <h2 className="mt-2 text-xl font-bold text-[#153f32]">
                  Detail Anggota
                </h2>

                <p className="mt-1 text-sm text-[#6b756f]">
                  Informasi lengkap pendaftar anggota yayasan.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2f4f0] text-xl !text-[#6b756f] transition hover:bg-red-50 hover:!text-red-600"
              >
                ×
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#edf2ed] text-xl font-bold text-[#153f32]">
                  {selectedMember.name.charAt(0)}
                </div>

                <div>
                  <h3 className="font-bold text-[#153f32]">
                    {selectedMember.name}
                  </h3>

                  <p className="mt-1 text-sm text-[#6b756f]">
                    {selectedMember.occupation}
                  </p>

                  <div className="mt-2">
                    <StatusBadge status={selectedMember.status} />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  ["Email", selectedMember.email],
                  ["Nomor WhatsApp", selectedMember.phone],
                  ["Alamat", selectedMember.address],
                  ["Pekerjaan", selectedMember.occupation],
                  ["Tanggal Pendaftaran", selectedMember.joinDate],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex flex-col gap-1 border-b border-[#edf0eb] pb-3 sm:flex-row sm:justify-between"
                  >
                    <span className="text-xs font-medium text-[#8a948d]">
                      {label}
                    </span>

                    <span className="text-sm font-medium text-[#26332e] sm:text-right">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#e5e8e2] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => handleDelete(selectedMember.id)}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-red-50 px-5 py-3 text-sm font-semibold !text-red-600 transition hover:bg-red-100"
                >
                  Hapus Anggota
                </button>

                {selectedMember.status === "Menunggu Persetujuan" && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        updateStatus(selectedMember.id, "Ditolak")
                      }
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold !text-red-600 transition hover:bg-red-50"
                    >
                      Tolak
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateStatus(selectedMember.id, "Aktif")
                      }
                      className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102f26]"
                    >
                      Setujui Anggota
                    </button>
                  </>
                )}

                {selectedMember.status === "Ditolak" && (
                  <button
                    type="button"
                    onClick={() =>
                      updateStatus(selectedMember.id, "Aktif")
                    }
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102f26]"
                  >
                    Aktifkan Anggota
                  </button>
                )}

                {selectedMember.status === "Aktif" && (
                  <button
                    type="button"
                    onClick={() =>
                      updateStatus(
                        selectedMember.id,
                        "Menunggu Persetujuan"
                      )
                    }
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm font-semibold !text-amber-700 transition hover:bg-amber-100"
                  >
                    Kembalikan ke Menunggu
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
