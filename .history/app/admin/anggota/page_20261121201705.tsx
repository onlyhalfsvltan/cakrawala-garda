
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Member = {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  occupation: string;
  registeredAt: string;
  status: "Menunggu" | "Disetujui" | "Ditolak";
};

const initialMembers: Member[] = [
  {
    id: 1,
    name: "Andi Pratama",
    email: "andi@email.com",
    phone: "081234567801",
    address: "Jakarta",
    occupation: "Mahasiswa",
    registeredAt: "2026-11-10",
    status: "Menunggu",
  },
  {
    id: 2,
    name: "Siti Rahma",
    email: "siti@email.com",
    phone: "081234567802",
    address: "Bogor",
    occupation: "Wiraswasta",
    registeredAt: "2026-11-12",
    status: "Disetujui",
  },
  {
    id: 3,
    name: "Budi Santoso",
    email: "budi@email.com",
    phone: "081234567803",
    address: "Bekasi",
    occupation: "Karyawan",
    registeredAt: "2026-11-15",
    status: "Menunggu",
  },
  {
    id: 4,
    name: "Dewi Lestari",
    email: "dewi@email.com",
    phone: "081234567804",
    address: "Depok",
    occupation: "Guru",
    registeredAt: "2026-11-17",
    status: "Ditolak",
  },
];

type FilterStatus = "Semua" | Member["status"];

export default function AdminMembersPage() {
  const [members, setMembers] = useState(initialMembers);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterStatus>("Semua");
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        member.name.toLowerCase().includes(keyword) ||
        member.email.toLowerCase().includes(keyword);

      const matchesStatus =
        filter === "Semua" || member.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [members, search, filter]);

  const pendingCount = members.filter(
    (member) => member.status === "Menunggu"
  ).length;

  const approvedCount = members.filter(
    (member) => member.status === "Disetujui"
  ).length;

  const rejectedCount = members.filter(
    (member) => member.status === "Ditolak"
  ).length;

  const updateStatus = (
    id: number,
    status: Member["status"]
  ) => {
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
    if (window.confirm("Yakin ingin menghapus data anggota ini?")) {
      setMembers((current) =>
        current.filter((member) => member.id !== id)
      );
      setSelectedMember(null);
    }
  };

  const statusStyle = (status: Member["status"]) => {
    if (status === "Disetujui") {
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
              <Link href="/admin/anggota" className="block rounded-lg bg-[#153f32] px-4 py-3 font-semibold text-white">
                Data Anggota
              </Link>
              <Link href="/admin/donasi" className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2]">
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
                Manajemen Keanggotaan
              </p>
              <h1 className="mt-2 text-3xl font-bold text-[#153f32]">
                Data Anggota
              </h1>
              <p className="mt-2 text-sm leading-7 text-[#6b756f]">
                Periksa dan kelola permohonan pendaftaran anggota yayasan.
              </p>
            </div>

            {/* STATISTICS */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5">
                <p className="text-sm text-[#6b756f]">Total Pendaftar</p>
                <p className="mt-3 text-3xl font-bold text-[#153f32]">
                  {members.length}
                </p>
              </div>

              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5">
                <p className="text-sm text-[#6b756f]">Menunggu</p>
                <p className="mt-3 text-3xl font-bold text-amber-600">
                  {pendingCount}
                </p>
              </div>

              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5">
                <p className="text-sm text-[#6b756f]">Disetujui</p>
                <p className="mt-3 text-3xl font-bold text-green-700">
                  {approvedCount}
                </p>
              </div>

              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5">
                <p className="text-sm text-[#6b756f]">Ditolak</p>
                <p className="mt-3 text-3xl font-bold text-red-600">
                  {rejectedCount}
                </p>
              </div>
            </div>

            {/* MEMBER TABLE */}
            <div className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white">

              <div className="flex flex-col gap-4 border-b border-[#e5e8e2] p-6">
                <div>
                  <h2 className="font-bold text-[#153f32]">
                    Daftar Pendaftar Anggota
                  </h2>
                  <p className="mt-1 text-sm text-[#6b756f]">
                    Periksa status dan informasi setiap pendaftar.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-[1fr_190px]">
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama atau email..."
                    className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                  />

                  <select
                    value={filter}
                    onChange={(e) =>
                      setFilter(e.target.value as FilterStatus)
                    }
                    className="w-full rounded-lg border border-[#e5e8e2] bg-white px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                  >
                    <option value="Semua">Semua Status</option>
                    <option value="Menunggu">Menunggu</option>
                    <option value="Disetujui">Disetujui</option>
                    <option value="Ditolak">Ditolak</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-[#f7f7f2] text-xs uppercase tracking-wide text-[#6b756f]">
                    <tr>
                      <th className="px-6 py-4">Anggota</th>
                      <th className="px-6 py-4">Nomor WhatsApp</th>
                      <th className="px-6 py-4">Tanggal Daftar</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Aksi</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#e5e8e2]">
                    {filteredMembers.map((member) => (
                      <tr key={member.id}>
                        <td className="px-6 py-5">
                          <p className="font-semibold text-[#153f32]">
                            {member.name}
                          </p>
                          <p className="mt-1 text-xs text-[#6b756f]">
                            {member.email}
                          </p>
                        </td>

                        <td className="px-6 py-5 text-[#6b756f]">
                          {member.phone}
                        </td>

                        <td className="px-6 py-5 text-[#6b756f]">
                          {member.registeredAt}
                        </td>

                        <td className="px-6 py-5">
                          <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(member.status)}`}>
                            {member.status}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <button
                            onClick={() => setSelectedMember(member)}
                            className="rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold text-[#153f32] hover:bg-[#dfe9df]"
                          >
                            Detail
                          </button>
                        </td>
                      </tr>
                    ))}

                    {filteredMembers.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-[#6b756f]">
                          Tidak ada data anggota yang sesuai.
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

      {/* MEMBER DETAIL MODAL */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#b18d42]">
                  Detail Pendaftar
                </p>
                <h2 className="mt-2 text-xl font-bold text-[#153f32]">
                  Informasi Anggota
                </h2>
              </div>

              <button
                onClick={() => setSelectedMember(null)}
                className="text-2xl text-[#6b756f] hover:text-red-600"
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl bg-[#f7f7f2] p-5">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#153f32] text-xl font-bold text-white">
                  {selectedMember.name.charAt(0)}
                </div>
                <h3 className="font-bold text-[#153f32]">
                  {selectedMember.name}
                </h3>
                <p className="mt-1 text-sm text-[#6b756f]">
                  {selectedMember.email}
                </p>
                <span className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(selectedMember.status)}`}>
                  {selectedMember.status}
                </span>
              </div>

              {[
                ["Nomor WhatsApp", selectedMember.phone],
                ["Alamat", selectedMember.address],
                ["Pekerjaan", selectedMember.occupation],
                ["Tanggal Pendaftaran", selectedMember.registeredAt],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col gap-1 border-b border-[#e5e8e2] pb-3 sm:flex-row sm:justify-between">
                  <span className="text-sm text-[#6b756f]">{label}</span>
                  <span className="text-sm font-semibold text-[#26332e] sm:text-right">
                    {value}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap justify-between gap-3 border-t border-[#e5e8e2] pt-6">
              <button
                onClick={() => handleDelete(selectedMember.id)}
                className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100"
              >
                Hapus Data
              </button>

              <div className="flex flex-wrap gap-2">
                {selectedMember.status !== "Disetujui" && (
                  <button
                    onClick={() => updateStatus(selectedMember.id, "Disetujui")}
                    className="rounded-lg bg-[#153f32] px-4 py-3 text-sm font-semibold text-white hover:bg-[#102f26]"
                  >
                    Setujui
                  </button>
                )}

                {selectedMember.status !== "Ditolak" && (
                  <button
                    onClick={() => updateStatus(selectedMember.id, "Ditolak")}
                    className="rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100"
                  >
                    Tolak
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
