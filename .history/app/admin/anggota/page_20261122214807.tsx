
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

const menuItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "▦" },
  { label: "Kelola Program", href: "/admin/program", icon: "◇" },
  { label: "Kelola Kegiatan", href: "/admin/kegiatan", icon: "▧" },
  { label: "Kelola Berita", href: "/admin/berita", icon: "▤" },
  { label: "Kelola Galeri", href: "/admin/galeri", icon: "▣" },
  { label: "Data Anggota", href: "/admin/anggota", icon: "♙" },
  { label: "Data Donasi", href: "/admin/donasi", icon: "♡" },
];

function StatusBadge({ status }: { status: MemberStatus }) {
  const styles: Record<MemberStatus, string> = {
    "Menunggu Persetujuan": "bg-amber-50 text-amber-700 border-amber-200",
    Aktif: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Ditolak: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export default function AdminAnggotaPage() {
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const totalMembers = members.length;
  const waitingMembers = members.filter(
    (member) => member.status === "Menunggu Persetujuan"
  ).length;
  const activeMembers = members.filter(
    (member) => member.status === "Aktif"
  ).length;
  const rejectedMembers = members.filter(
    (member) => member.status === "Ditolak"
  ).length;

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        member.name.toLowerCase().includes(keyword) ||
        member.email.toLowerCase().includes(keyword) ||
        member.phone.toLowerCase().includes(keyword);

      const matchesStatus =
        filterStatus === "Semua Status" || member.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [members, search, filterStatus]);

  function updateMemberStatus(id: number, status: MemberStatus) {
    setMembers((current) =>
      current.map((member) =>
        member.id === id ? { ...member, status } : member
      )
    );

    setSelectedMember((current) =>
      current?.id === id ? { ...current, status } : current
    );
  }

  function deleteMember(id: number) {
    const confirmed = window.confirm(
      "Apakah Anda yakin ingin menghapus data anggota ini?"
    );

    if (!confirmed) return;

    setMembers((current) => current.filter((member) => member.id !== id));
    setSelectedMember(null);
  }

  return (
    <div className="min-h-screen bg-[#f5f6f2] text-[#26332e]">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#153f32] text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="border-b border-white/10 px-6 py-6">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-lg font-bold text-[#153f32]">
              CG
            </div>
            <div>
              <p className="text-sm font-bold tracking-wide text-white">
                CAKRAWALA GARDA
              </p>
              <p className="mt-1 text-xs text-white/60">Admin Panel</p>
            </div>
          </Link>
        </div>

        <div className="px-5 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
            Menu Utama
          </p>

          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const active = item.href === "/admin/anggota";

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-white !text-[#153f32] shadow-sm"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="flex h-5 w-5 items-center justify-center text-lg">
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-white/10 p-5">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <span className="text-lg">↗</span>
            Kembali ke Website
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:ml-[270px]">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#e5e8e2] bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e5e8e2] text-xl text-[#153f32] lg:hidden"
              aria-label="Buka menu"
            >
              ☰
            </button>

            <div>
              <p className="text-sm font-semibold text-[#26332e]">
                Panel Administrasi
              </p>
              <p className="hidden text-xs text-[#87918b] sm:block">
                Yayasan Cakrawala Garda Indonesia
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-[#26332e]">
                Administrator
              </p>
              <p className="text-xs text-[#87918b]">Pengelola Website</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8eee9] font-bold text-[#153f32]">
              A
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] p-4 sm:p-7 lg:p-9">
          {/* Page heading */}
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#a58a4e]">
                Manajemen Keanggotaan
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-[#153f32] sm:text-3xl">
                Data Anggota
              </h1>
              <p className="mt-2 text-sm text-[#78827c]">
                Kelola data, status, dan persetujuan anggota yayasan.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#e5e8e2] bg-white px-4 py-3 text-sm text-[#78827c]">
              <span className="text-[#153f32]">♙</span>
              Total {totalMembers} anggota
            </div>
          </div>

          {/* Statistics */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[#e8ebe5] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#78827c]">Total Anggota</p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf2ee] text-lg text-[#153f32]">
                  ♙
                </span>
              </div>
              <p className="mt-4 text-3xl font-bold text-[#153f32]">
                {totalMembers}
              </p>
              <p className="mt-1 text-xs text-[#9aa29d]">
                Seluruh pendaftar anggota
              </p>
            </div>

            <div className="rounded-2xl border border-[#e8ebe5] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#78827c]">Menunggu Persetujuan</p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-600">
                  ◷
                </span>
              </div>
              <p className="mt-4 text-3xl font-bold text-amber-600">
                {waitingMembers}
              </p>
              <p className="mt-1 text-xs text-[#9aa29d]">
                Perlu ditinjau administrator
              </p>
            </div>

            <div className="rounded-2xl border border-[#e8ebe5] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#78827c]">Anggota Aktif</p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-lg text-emerald-600">
                  ✓
                </span>
              </div>
              <p className="mt-4 text-3xl font-bold text-emerald-600">
                {activeMembers}
              </p>
              <p className="mt-1 text-xs text-[#9aa29d]">
                Anggota yang telah disetujui
              </p>
            </div>

            <div className="rounded-2xl border border-[#e8ebe5] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#78827c]">Ditolak</p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-lg text-red-600">
                  ×
                </span>
              </div>
              <p className="mt-4 text-3xl font-bold text-red-600">
                {rejectedMembers}
              </p>
              <p className="mt-1 text-xs text-[#9aa29d]">
                Pendaftaran tidak disetujui
              </p>
            </div>
          </div>

          {/* Member table */}
          <section className="overflow-hidden rounded-2xl border border-[#e8ebe5] bg-white shadow-sm">
            <div className="border-b border-[#edf0eb] p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
                <div>
                  <h2 className="font-bold text-[#26332e]">
                    Daftar Anggota
                  </h2>
                  <p className="mt-1 text-xs text-[#87918b]">
                    Informasi anggota yang telah mendaftar melalui website.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa29d]">
                      ⌕
                    </span>
                    <input
                      type="text"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Cari nama, email, nomor..."
                      className="h-11 w-full rounded-xl border border-[#e3e8e1] bg-[#fbfcfa] pl-9 pr-4 text-sm outline-none transition placeholder:text-[#a4aca6] focus:border-[#153f32] sm:w-[250px]"
                    />
                  </div>

                  <select
                    value={filterStatus}
                    onChange={(event) => setFilterStatus(event.target.value)}
                    className="h-11 rounded-xl border border-[#e3e8e1] bg-[#fbfcfa] px-3 text-sm text-[#526057] outline-none focus:border-[#153f32]"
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
                  <tr className="text-xs font-semibold uppercase tracking-wide text-[#87918b]">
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
                      className="transition hover:bg-[#fbfcfa]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e9efea] text-sm font-bold text-[#153f32]">
                            {member.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[#26332e]">
                              {member.name}
                            </p>
                            <p className="mt-1 text-xs text-[#929b95]">
                              {member.occupation}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm text-[#526057]">
                          {member.email}
                        </p>
                        <p className="mt-1 text-xs text-[#929b95]">
                          {member.phone}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-[#68746c]">
                        {member.joinDate}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={member.status} />
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedMember(member)}
                            className="rounded-lg border border-[#dfe7df] px-3 py-2 text-xs font-semibold !text-[#153f32] transition hover:bg-[#edf3ee]"
                          >
                            Detail
                          </button>

                          {member.status === "Menunggu Persetujuan" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateMemberStatus(member.id, "Aktif")
                              }
                              className="rounded-lg bg-[#153f32] px-3 py-2 text-xs font-semibold !text-white transition hover:bg-[#102f26]"
                            >
                              Setujui
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => deleteMember(member.id)}
                            className="rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold !text-red-600 transition hover:bg-red-50"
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
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#f2f4f0] text-xl text-[#87918b]">
                          ⌕
                        </div>
                        <p className="text-sm font-semibold text-[#526057]">
                          Data anggota tidak ditemukan
                        </p>
                        <p className="mt-1 text-xs text-[#9aa29d]">
                          Coba ubah kata kunci atau filter status.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col justify-between gap-2 border-t border-[#edf0eb] px-5 py-4 text-xs text-[#929b95] sm:flex-row sm:items-center">
              <p>
                Menampilkan {filteredMembers.length} dari {totalMembers} anggota
              </p>
              <p>Data anggota Yayasan Cakrawala Garda Indonesia</p>
            </div>
          </section>
        </div>
      </main>

      {/* Member detail modal */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#edf0eb] px-6 py-5">
              <div>
                <h2 className="font-bold text-[#153f32]">
                  Detail Anggota
                </h2>
                <p className="mt-1 text-xs text-[#87918b]">
                  Informasi lengkap pendaftar anggota.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="Tutup detail"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f3f5f1] text-lg !text-[#526057] transition hover:bg-[#e9eee8]"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e9efea] text-xl font-bold text-[#153f32]">
                  {selectedMember.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#26332e]">
                    {selectedMember.name}
                  </h3>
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
                    <span className="text-xs text-[#87918b]">{label}</span>
                    <span className="text-sm font-medium text-[#26332e] sm:max-w-[65%] sm:text-right">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                {selectedMember.status === "Menunggu Persetujuan" && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        updateMemberStatus(selectedMember.id, "Aktif")
                      }
                      className="flex-1 rounded-xl bg-[#153f32] px-4 py-3 text-sm font-semibold !text-white transition hover:bg-[#102f26]"
                    >
                      Setujui Anggota
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateMemberStatus(selectedMember.id, "Ditolak")
                      }
                      className="flex-1 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold !text-red-600 transition hover:bg-red-100"
                    >
                      Tolak Pendaftaran
                    </button>
                  </>
                )}

                {selectedMember.status === "Ditolak" && (
                  <button
                    type="button"
                    onClick={() =>
                      updateMemberStatus(selectedMember.id, "Aktif")
                    }
                    className="flex-1 rounded-xl bg-[#153f32] px-4 py-3 text-sm font-semibold !text-white transition hover:bg-[#102f26]"
                  >
                    Aktifkan Anggota
                  </button>
                )}

                {selectedMember.status === "Aktif" && (
                  <button
                    type="button"
                    onClick={() =>
                      updateMemberStatus(
                        selectedMember.id,
                        "Menunggu Persetujuan"
                      )
                    }
                    className="flex-1 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold !text-amber-700 transition hover:bg-amber-100"
                  >
                    Kembalikan ke Menunggu
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
