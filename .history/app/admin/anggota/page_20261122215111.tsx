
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
    "Menunggu Persetujuan": "bg-amber-50 text-amber-700",
    Aktif: "bg-emerald-50 text-emerald-700",
    Ditolak: "bg-red-50 text-red-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${styles[status]}`}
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
        member.phone.includes(keyword);

      const matchesStatus =
        filterStatus === "Semua Status" ||
        member.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [members, search, filterStatus]);

  function updateStatus(id: number, status: MemberStatus) {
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
    if (!window.confirm("Yakin ingin menghapus data anggota ini?")) return;

    setMembers((current) => current.filter((member) => member.id !== id));
    setSelectedMember(null);
  }

  return (
    <main className="flex min-h-screen flex-1 bg-[#f4f6f3]">
      {/* Overlay mobile */}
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
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#153f32] text-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="border-b border-white/10 px-6 py-6">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white font-bold text-[#153f32]">
              CG
            </div>
            <div>
              <p className="text-sm font-bold tracking-wide">
                CAKRAWALA GARDA
              </p>
              <p className="mt-1 text-xs text-white/60">Admin Panel</p>
            </div>
          </Link>
        </div>

        <div className="px-4 py-6">
          <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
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
                      ? "bg-[#d8b76a] !text-[#153f32]"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="w-5 text-center text-base">
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-white/10 p-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <span>↗</span>
            Kembali ke Website
          </Link>
        </div>
      </aside>

      {/* Konten utama */}
      <section className="min-w-0 flex-1">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#e5e8e2] bg-white px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e5e8e2] text-lg text-[#153f32] lg:hidden"
              aria-label="Buka menu"
            >
              ☰
            </button>

            <div>
              <p className="text-sm font-semibold text-[#153f32]">
                Panel Administrasi
              </p>
              <p className="mt-1 text-xs text-[#8b968e]">
                Yayasan Cakrawala Garda Indonesia
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-[#26332e]">
                Administrator
              </p>
              <p className="text-xs text-[#8b968e]">Pengelola Website</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#edf1eb] font-semibold text-[#153f32]">
              A
            </div>
          </div>
        </header>

        <div className="p-5 sm:p-8">
          {/* Judul halaman */}
          <div className="mb-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#b18b3e]">
              Manajemen Keanggotaan
            </p>
            <h1 className="text-2xl font-bold text-[#153f32] sm:text-3xl">
              Data Anggota
            </h1>
            <p className="mt-2 text-sm text-[#8b968e]">
              Kelola informasi dan status keanggotaan yayasan.
            </p>
          </div>

          {/* Statistik */}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total Anggota",
                value: members.length,
                icon: "♙",
                color: "text-[#153f32]",
              },
              {
                label: "Menunggu Persetujuan",
                value: waitingMembers,
                icon: "◷",
                color: "text-amber-600",
              },
              {
                label: "Anggota Aktif",
                value: activeMembers,
                icon: "✓",
                color: "text-emerald-600",
              },
              {
                label: "Ditolak",
                value: rejectedMembers,
                icon: "×",
                color: "text-red-600",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#e5e8e2] bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[#6b756f]">{item.label}</p>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf1eb] text-lg text-[#153f32]">
                    {item.icon}
                  </div>
                </div>
                <p className={`mt-4 text-3xl font-bold ${item.color}`}>
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-[#8b968e]">
                  Data keanggotaan yayasan
                </p>
              </div>
            ))}
          </div>

          {/* Tabel anggota */}
          <section className="mt-9 overflow-hidden rounded-xl border border-[#e5e8e2] bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-[#e5e8e2] p-5 sm:p-6 lg:flex-row lg:items-center">
              <div>
                <h2 className="font-semibold text-[#153f32]">
                  Daftar Anggota
                </h2>
                <p className="mt-1 text-xs text-[#8b968e]">
                  Daftar pengguna yang telah mengajukan pendaftaran anggota.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari nama, email, nomor..."
                  className="h-11 rounded-lg border border-[#e5e8e2] px-4 text-sm outline-none transition placeholder:text-[#a0a9a2] focus:border-[#153f32] sm:w-64"
                />

                <select
                  value={filterStatus}
                  onChange={(event) => setFilterStatus(event.target.value)}
                  className="h-11 rounded-lg border border-[#e5e8e2] bg-white px-3 text-sm text-[#526057] outline-none focus:border-[#153f32]"
                >
                  <option>Semua Status</option>
                  <option>Menunggu Persetujuan</option>
                  <option>Aktif</option>
                  <option>Ditolak</option>
                </select>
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
                    <tr key={member.id} className="hover:bg-[#fbfcfa]">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#edf1eb] font-semibold text-[#153f32]">
                            {member.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[#26332e]">
                              {member.name}
                            </p>
                            <p className="mt-1 text-xs text-[#8b968e]">
                              {member.occupation}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm text-[#526057]">
                          {member.email}
                        </p>
                        <p className="mt-1 text-xs text-[#8b968e]">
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
                            onClick={() => setSelectedMember(member)}
                            className="rounded-lg border border-[#e5e8e2] px-3 py-2 text-xs font-medium !text-[#153f32] transition hover:bg-[#edf1eb]"
                          >
                            Detail
                          </button>

                          {member.status === "Menunggu Persetujuan" && (
                            <button
                              type="button"
                              onClick={() => updateStatus(member.id, "Aktif")}
                              className="rounded-lg bg-[#153f32] px-3 py-2 text-xs font-medium !text-white transition hover:bg-[#102f26]"
                            >
                              Setujui
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => deleteMember(member.id)}
                            className="rounded-lg border border-red-100 px-3 py-2 text-xs font-medium !text-red-600 transition hover:bg-red-50"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredMembers.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-14 text-center text-sm text-[#8b968e]"
                      >
                        Tidak ada data anggota yang ditemukan.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[#e5e8e2] px-6 py-4 text-xs text-[#8b968e]">
              Menampilkan {filteredMembers.length} dari {members.length} anggota
            </div>
          </section>
        </div>
      </section>

      {/* Modal detail anggota */}
      {selectedMember && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#e5e8e2] px-6 py-5">
              <div>
                <h2 className="font-semibold text-[#153f32]">
                  Detail Anggota
                </h2>
                <p className="mt-1 text-xs text-[#8b968e]">
                  Informasi lengkap anggota yayasan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f4f6f3] text-lg !text-[#526057] hover:bg-[#e9eee8]"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#edf1eb] text-xl font-bold text-[#153f32]">
                  {selectedMember.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold text-[#26332e]">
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
                    <span className="text-xs text-[#8b968e]">{label}</span>
                    <span className="text-sm font-medium text-[#26332e] sm:text-right">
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
                      onClick={() => updateStatus(selectedMember.id, "Aktif")}
                      className="flex-1 rounded-lg bg-[#153f32] px-4 py-3 text-sm font-medium !text-white hover:bg-[#102f26]"
                    >
                      Setujui Anggota
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateStatus(selectedMember.id, "Ditolak")
                      }
                      className="flex-1 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium !text-red-600 hover:bg-red-100"
                    >
                      Tolak Pendaftaran
                    </button>
                  </>
                )}

                {selectedMember.status === "Ditolak" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(selectedMember.id, "Aktif")}
                    className="flex-1 rounded-lg bg-[#153f32] px-4 py-3 text-sm font-medium !text-white hover:bg-[#102f26]"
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
                    className="flex-1 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium !text-amber-700 hover:bg-amber-100"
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
