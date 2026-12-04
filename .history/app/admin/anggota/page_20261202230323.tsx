
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  FileText,
} from "lucide-react";

type MemberStatus = "pending" | "approved" | "rejected";

type Member = {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  reason: string | null;
  education: string;
  institution: string;
  cvUrl: string | null;
  status: MemberStatus;
  adminNotes: string | null;
  reviewedAt: string | null;
  joinDate: string;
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
];

const inputClass =
  "w-full rounded-xl border border-[#e5e8e2] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#9ca59e] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10";

const statusLabels: Record<MemberStatus, string> = {
  pending: "Menunggu Persetujuan",
  approved: "Aktif",
  rejected: "Ditolak",
};

function StatusBadge({ status }: { status: MemberStatus }) {
  const styles: Record<MemberStatus, string> = {
    pending: "bg-amber-50 text-amber-700",
    approved: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-600",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${styles[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {statusLabels[status]}
    </span>
  );
}

function formatDate(date: string) {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(parsedDate);
}

export default function AdminAnggotaPage() {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [adminNotes, setAdminNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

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

  // Mengambil data anggota dari API
  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await fetch("/api/admin/anggota", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Gagal mengambil data anggota."
        );
      }

      setMembers(result.members ?? []);
    } catch (error) {
      console.error("Fetch anggota error:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengambil data anggota."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // Statistik anggota
  const waitingCount = members.filter(
    (member) => member.status === "pending"
  ).length;

  const activeCount = members.filter(
    (member) => member.status === "approved"
  ).length;

  const rejectedCount = members.filter(
    (member) => member.status === "rejected"
  ).length;

  // Pencarian dan filter
  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const keyword = search.toLowerCase().trim();

      const matchesSearch =
        member.name.toLowerCase().includes(keyword) ||
        member.email.toLowerCase().includes(keyword) ||
        member.phone.includes(keyword);

      const matchesStatus =
        filterStatus === "all" ||
        member.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [members, search, filterStatus]);

  // Membuka detail anggota
  const openDetail = (member: Member) => {
    setSelectedMember(member);
    setAdminNotes(member.adminNotes ?? "");
    setSuccessMessage("");
    setErrorMessage("");
    setIsModalOpen(true);
  };

  // Menutup modal
  const closeModal = () => {
    if (updating) return;

    setIsModalOpen(false);
    setSelectedMember(null);
    setAdminNotes("");
  };

  // Memperbarui status anggota di database
  const updateStatus = async (
    member: Member,
    status: MemberStatus
  ) => {
    const confirmationMessages: Record<MemberStatus, string> = {
      pending: "Mengembalikan anggota ke status menunggu persetujuan?",
      approved: "Apakah kamu yakin ingin menyetujui anggota ini?",
      rejected: "Apakah kamu yakin ingin menolak pendaftaran anggota ini?",
    };

    const confirmed = window.confirm(
      confirmationMessages[status]
    );

    if (!confirmed) return;

    try {
      setUpdating(true);
      setUpdatingId(member.id);
      setErrorMessage("");
      setSuccessMessage("");

      const response = await fetch("/api/admin/anggota", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: member.id,
          status,
          admin_notes: adminNotes,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Gagal memperbarui status anggota."
        );
      }

      const updatedMember: Member = {
        ...member,
        status: result.member.status,
        adminNotes: result.member.admin_notes,
        reviewedAt: result.member.reviewed_at,
      };

      setMembers((current) =>
        current.map((item) =>
          item.id === member.id ? updatedMember : item
        )
      );

      setSelectedMember(updatedMember);
      setAdminNotes(updatedMember.adminNotes ?? "");

      setSuccessMessage(
        result.message || "Status anggota berhasil diperbarui."
      );
    } catch (error) {
      console.error("Update status error:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memperbarui status."
      );
    } finally {
      setUpdating(false);
      setUpdatingId(null);
    }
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
                  Data Anggota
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

          {/* ERROR MESSAGE */}
          {errorMessage && !isModalOpen && (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-red-700">
                {errorMessage}
              </p>

              <button
                type="button"
                onClick={fetchMembers}
                className="text-sm font-semibold text-red-700 underline"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {/* PAGE HEADER */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#e5e8e2] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                Administrator
              </p>

              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#153f32] sm:text-3xl">
                Manajemen Anggota
              </h2>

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
                {loading ? "—" : members.length}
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
                {loading ? "—" : waitingCount}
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
                {loading ? "—" : activeCount}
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
                {loading ? "—" : rejectedCount}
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
                    className={`${inputClass} sm:w-52`}
                  >
                    <option value="all">Semua Status</option>
                    <option value="pending">
                      Menunggu Persetujuan
                    </option>
                    <option value="approved">Aktif</option>
                    <option value="rejected">Ditolak</option>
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
                  {loading && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-16 text-center text-sm text-[#6b756f]"
                      >
                        Sedang mengambil data anggota...
                      </td>
                    </tr>
                  )}

                  {!loading &&
                    filteredMembers.map((member) => (
                      <tr
                        key={member.id}
                        className="transition hover:bg-[#fcfcfa]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] text-sm font-bold text-[#153f32]">
                              {member.name.charAt(0).toUpperCase()}
                            </div>

                            <div>
                              <p className="text-sm font-bold text-[#153f32]">
                                {member.name}
                              </p>

                              <p className="mt-1 text-xs text-[#8a948d]">
                                Pendaftar anggota
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm text-[#526157]">
                            {member.email || "-"}
                          </p>

                          <p className="mt-1 text-xs text-[#8a948d]">
                            {member.phone}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-[#6b756f]">
                          {formatDate(member.joinDate)}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={member.status} />
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openDetail(member)}
                              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold text-[#153f32] transition hover:bg-[#dfe9df]"
                            >
                              Detail
                            </button>

                            {member.status === "pending" && (
                              <button
                                type="button"
                                disabled={updatingId === member.id}
                                onClick={() =>
                                  updateStatus(member, "approved")
                                }
                                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#153f32] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {updatingId === member.id
                                  ? "Memproses..."
                                  : "Setujui"}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}

                  {!loading && filteredMembers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-16 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2ed] text-2xl text-[#153f32]">
                          ♙
                        </div>

                        <h3 className="mt-4 font-semibold text-[#153f32]">
                          {members.length === 0
                            ? "Belum Ada Data Anggota"
                            : "Data Anggota Tidak Ditemukan"}
                        </h3>

                        <p className="mt-1 text-sm text-[#6b756f]">
                          {members.length === 0
                            ? "Data pendaftaran anggota akan muncul di sini."
                            : "Coba ubah kata kunci atau filter pencarian."}
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-[#e5e8e2] px-6 py-4 text-xs text-[#8a948d]">
              Menampilkan {loading ? "—" : filteredMembers.length} dari{" "}
              {loading ? "—" : members.length} anggota
            </div>
          </div>
        </div>
      </section>

      {/* DETAIL MODAL */}
      {isModalOpen && selectedMember && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#102f26]/60 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* MODAL HEADER */}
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
                onClick={closeModal}
                disabled={updating}
                aria-label="Tutup"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2f4f0] text-xl text-[#6b756f] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
              >
                ×
              </button>
            </div>

            {/* MODAL CONTENT */}
            <div className="max-h-[75vh] overflow-y-auto p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#edf2ed] text-xl font-bold text-[#153f32]">
                  {selectedMember.name.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h3 className="font-bold text-[#153f32]">
                    {selectedMember.name}
                  </h3>

                  <p className="mt-1 text-sm text-[#6b756f]">
                    Pendaftar anggota yayasan
                  </p>

                  <div className="mt-2">
                    <StatusBadge status={selectedMember.status} />
                  </div>
                </div>
              </div>

              {/* INFORMASI ANGGOTA */}
              <div className="space-y-4">
                {[
                  ["Email", selectedMember.email || "-"],
                  ["Nomor WhatsApp", selectedMember.phone || "-"],
                  ["Alamat", selectedMember.address || "-"],
                  ["Pendidikan Terakhir", selectedMember.education || "-"],
                  ["Institusi / Sekolah", selectedMember.institution || "-"],
                  [
                    "Tanggal Pendaftaran",
                    formatDate(selectedMember.joinDate),
                  ],
                  [
                    "Tanggal Peninjauan",
                    selectedMember.reviewedAt
                      ? formatDate(selectedMember.reviewedAt)
                      : "Belum ditinjau",
                  ],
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

              {/* DOKUMEN CV */}
              <div className="mt-6">
                <p className="mb-2 text-sm font-semibold text-[#153f32]">
                  Curriculum Vitae (CV)
                </p>

                {selectedMember.cvUrl ? (
                  <div className="flex flex-col gap-3 rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                        <FileText size={20} />
                      </span>

                      <div>
                        <p className="text-sm font-semibold text-[#26332e]">
                          Dokumen CV Pendaftar
                        </p>
                        <p className="mt-1 text-xs text-[#8a948d]">
                          Format PDF
                        </p>
                      </div>
                    </div>

                    <a
                      href={selectedMember.cvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#153f32] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#102f26]"
                    >
                      <ExternalLink size={15} />
                      Lihat CV
                    </a>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#dce2da] bg-[#f8f9f6] p-4 text-sm text-[#8a948d]">
                    Pendaftar tidak melampirkan CV.
                  </div>
                )}
              </div>

              {/* ALASAN MENDAFTAR */}
              <div className="mt-6">
                <label className="mb-2 block text-sm font-semibold text-[#153f32]">
                  Alasan Bergabung
                </label>

                <div className="rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] p-4 text-sm leading-6 text-[#526157]">
                  {selectedMember.reason || "Tidak ada alasan yang diberikan."}
                </div>
              </div>

              {/* CATATAN ADMIN */}
              <div className="mt-5">
                <label
                  htmlFor="adminNotes"
                  className="mb-2 block text-sm font-semibold text-[#153f32]"
                >
                  Catatan Administrator
                </label>

                <textarea
                  id="adminNotes"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={3}
                  maxLength={2000}
                  placeholder="Tambahkan catatan terkait pendaftaran anggota..."
                  className={`${inputClass} resize-none`}
                />

                <p className="mt-1 text-right text-xs text-[#8a948d]">
                  {adminNotes.length}/2000 karakter
                </p>
              </div>

              {/* SUCCESS MESSAGE */}
              {successMessage && (
                <div className="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                  {successMessage}
                </div>
              )}

              {/* ERROR MESSAGE */}
              {errorMessage && isModalOpen && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMessage}
                </div>
              )}

              {/* MODAL ACTIONS */}
              <div className="mt-6 flex flex-col gap-3 border-t border-[#e5e8e2] pt-5">
                {selectedMember.status === "pending" && (
                  <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() =>
                        updateStatus(selectedMember, "rejected")
                      }
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      Tolak Pendaftaran
                    </button>

                    <button
                      type="button"
                      disabled={updating}
                      onClick={() =>
                        updateStatus(selectedMember, "approved")
                      }
                      className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:opacity-50"
                    >
                      {updating ? "Memproses..." : "Setujui Anggota"}
                    </button>
                  </div>
                )}

                {selectedMember.status === "rejected" && (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() =>
                      updateStatus(selectedMember, "approved")
                    }
                    className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:opacity-50"
                  >
                    {updating ? "Memproses..." : "Aktifkan Anggota"}
                  </button>
                )}

                {selectedMember.status === "approved" && (
                  <button
                    type="button"
                    disabled={updating}
                    onClick={() =>
                      updateStatus(selectedMember, "pending")
                    }
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm font-semibold text-amber-700 transition hover:bg-amber-100 disabled:opacity-50"
                  >
                    {updating
                      ? "Memproses..."
                      : "Kembalikan ke Menunggu"}
                  </button>
                )}

                <button
                  type="button"
                  disabled={updating}
                  onClick={closeModal}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#e5e8e2] px-5 py-3 text-sm font-semibold text-[#526157] transition hover:bg-[#f7f7f2] disabled:opacity-50"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
