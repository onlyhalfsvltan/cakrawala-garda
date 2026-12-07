"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Newspaper,
  Images,
  UserRound,
  Users,
  Wallet,
  Menu,
  ExternalLink,
  FileText,
  X,
  RefreshCw,
  Search,
  CheckCircle2,
  Clock3,
  XCircle,
  LoaderCircle,
  Trash2,
  Download,
  Bell,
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
  ktpUrl: string | null;
  status: MemberStatus;
  adminNotes: string | null;
  reviewedAt: string | null;
  joinDate: string;
};

type MemberApiResponse = {
  members?: unknown;
  error?: string;
};

type UpdateApiResponse = {
  member?: {
    status?: MemberStatus;
    admin_notes?: string | null;
    reviewed_at?: string | null;
  };
  message?: string;
  error?: string;
};

type DeleteApiResponse = {
  message?: string;
  error?: string;
  warning?: string | null;
  deletedMember?: {
    id?: string;
    userId?: string;
    name?: string;
  };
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
  "min-h-11 w-full rounded-xl border border-[#e5e8e2] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#9ca59e] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10 disabled:cursor-not-allowed disabled:opacity-60";

const statusLabels: Record<MemberStatus, string> = {
  pending: "Menunggu Persetujuan",
  approved: "Aktif",
  rejected: "Ditolak",
};

const statusStyles: Record<MemberStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-600",
};

function isMemberStatus(value: unknown): value is MemberStatus {
  return (
    value === "pending" ||
    value === "approved" ||
    value === "rejected"
  );
}

function getString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function normalizeMember(value: unknown): Member | null {
  if (!value || typeof value !== "object") return null;

  const item = value as Record<string, unknown>;

  if (
    typeof item.id !== "string" ||
    !isMemberStatus(item.status)
  ) {
    return null;
  }

  return {
    id: item.id,
    userId: getString(item.userId),
    name: getString(item.name, "Nama tidak tersedia"),
    email: getString(item.email),
    phone: getString(item.phone),
    address: getString(item.address),
    reason:
      typeof item.reason === "string" ? item.reason : null,
    education: getString(item.education),
    institution: getString(item.institution),
    cvUrl:
      typeof item.cvUrl === "string" && item.cvUrl.trim()
        ? item.cvUrl
        : null,
    ktpUrl:
      typeof item.ktpUrl === "string" && item.ktpUrl.trim()
        ? item.ktpUrl
        : null,
    status: item.status,
    adminNotes:
      typeof item.adminNotes === "string"
        ? item.adminNotes
        : null,
    reviewedAt:
      typeof item.reviewedAt === "string"
        ? item.reviewedAt
        : null,
    joinDate: getString(item.joinDate),
  };
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function StatusBadge({ status }: { status: MemberStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {statusLabels[status]}
    </span>
  );
}

function formatDate(value: string | null | undefined) {
  if (!value) return "-";

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);

  const parsedDate = dateOnly
    ? new Date(`${value}T00:00:00+07:00`)
    : new Date(value);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(parsedDate);
}

export default function AdminAnggotaPage() {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [selectedMember, setSelectedMember] =
    useState<Member | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [adminNotes, setAdminNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [adminName, setAdminName] = useState("Administrator");
  const [adminRole, setAdminRole] = useState("Admin Yayasan");
  const [adminAvatarUrl, setAdminAvatarUrl] = useState<string | null>(
    null
  );
  const [adminInfoLoading, setAdminInfoLoading] = useState(true);

  const [notificationOpen, setNotificationOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement | null>(null);

  // Mencatat aktivitas administrator ke audit log.
  const recordAdminActivity = useCallback(
    async (action: string, description: string) => {
      try {
        const response = await fetch("/api/admin/activity-logs", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            action,
            category: "Anggota",
            description,
          }),
        });

        if (!response.ok) {
          const result = await response.json().catch(() => null);

          console.error(
            "Gagal mencatat aktivitas administrator:",
            result?.message ??
              result?.error ??
              response.statusText
          );
        }
      } catch (activityError) {
        console.error(
          "Gagal mengirim aktivitas administrator:",
          activityError
        );
      }
    },
    []
  );

  // Identitas administrator.
  useEffect(() => {
    let active = true;

    async function getAdminInfo() {
      try {
        const response = await fetch("/api/admin/role", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(
            "Informasi administrator tidak dapat dimuat."
          );
        }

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
        console.error(
          "Gagal mengambil informasi administrator:",
          error
        );
      } finally {
        if (active) {
          setAdminInfoLoading(false);
        }
      }
    }

    void getAdminInfo();

    return () => {
      active = false;
    };
  }, []);

  // Mengambil foto profil administrator.
  useEffect(() => {
    let active = true;

    async function getAdminProfile() {
      try {
        const response = await fetch("/api/admin/profile", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Foto profil administrator tidak dapat dimuat.");
        }

        const data = await response.json();

        if (active) {
          setAdminAvatarUrl(
            typeof data.profile?.avatar_url === "string" &&
              data.profile.avatar_url.trim()
              ? data.profile.avatar_url
              : null
          );
        }
      } catch (error) {
        console.error(
          "Gagal mengambil foto profil administrator:",
          error
        );
      }
    }

    void getAdminProfile();

    return () => {
      active = false;
    };
  }, []);

  // Menutup dropdown notifikasi saat pengguna mengeklik area di luar dropdown.
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setNotificationOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Mengambil data anggota dari API.
  const fetchMembers = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/admin/anggota", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });

      let result: MemberApiResponse;

      try {
        result = await response.json();
      } catch {
        throw new Error("Respons server tidak dapat dibaca.");
      }

      if (!response.ok) {
        throw new Error(
          result.error || "Gagal mengambil data anggota."
        );
      }

      const rawMembers = Array.isArray(result.members)
        ? result.members
        : [];

      const normalizedMembers = rawMembers
        .map(normalizeMember)
        .filter((member): member is Member => member !== null);

      setMembers(normalizedMembers);
    } catch (error) {
      console.error("Fetch anggota error:", error);

      setErrorMessage(
        getErrorMessage(
          error,
          "Terjadi kesalahan saat mengambil data anggota."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMembers();
  }, [fetchMembers]);

  // Statistik anggota.
  const waitingCount = useMemo(
    () =>
      members.filter((member) => member.status === "pending")
        .length,
    [members]
  );

  const activeCount = useMemo(
    () =>
      members.filter((member) => member.status === "approved")
        .length,
    [members]
  );

  const rejectedCount = useMemo(
    () =>
      members.filter((member) => member.status === "rejected")
        .length,
    [members]
  );

  // Pencarian dan filter.
  const filteredMembers = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("id-ID");

    return members.filter((member) => {
      const searchableValues = [
        member.name,
        member.email,
        member.phone,
        member.address,
        member.institution,
        member.education,
      ];

      const matchesSearch =
        !keyword ||
        searchableValues.some((value) =>
          value.toLocaleLowerCase("id-ID").includes(keyword)
        );

      const matchesStatus =
        filterStatus === "all" ||
        member.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [members, search, filterStatus]);

  // Membuka detail anggota.
  const openDetail = useCallback((member: Member) => {
    setSelectedMember(member);
    setAdminNotes(member.adminNotes ?? "");
    setSuccessMessage("");
    setErrorMessage("");
    setIsModalOpen(true);
  }, []);

  // Menutup modal.
  const closeModal = useCallback(() => {
    if (updating || deletingId) return;

    setIsModalOpen(false);
    setSelectedMember(null);
    setAdminNotes("");
  }, [updating, deletingId]);

  // Menutup sidebar saat berpindah halaman.
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Mengunci scroll halaman saat modal terbuka dan mendukung Escape.
  useEffect(() => {
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !updating && !deletingId) {
        closeModal();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen, updating, deletingId, closeModal]);

  // Memperbarui status dan catatan anggota di database.
  const updateStatus = async (
    member: Member,
    status: MemberStatus
  ) => {
    if (updating || deletingId) return;

    const confirmationMessages: Record<MemberStatus, string> = {
      pending:
        "Mengembalikan anggota ke status menunggu persetujuan?",
      approved:
        "Apakah kamu yakin ingin menyetujui anggota ini?",
      rejected:
        "Apakah kamu yakin ingin menolak pendaftaran anggota ini?",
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
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          id: member.id,
          status,
          admin_notes: adminNotes.trim(),
        }),
      });

      let result: UpdateApiResponse;

      try {
        result = await response.json();
      } catch {
        throw new Error("Respons server tidak dapat dibaca.");
      }

      if (!response.ok) {
        throw new Error(
          result.error || "Gagal memperbarui status anggota."
        );
      }

      if (
        !result.member ||
        !isMemberStatus(result.member.status)
      ) {
        throw new Error(
          "Respons pembaruan anggota tidak memiliki data status yang valid."
        );
      }

      const updatedStatus = result.member.status;
      const updatedNotes =
        result.member.admin_notes ?? (adminNotes.trim() || null);

      const updatedMember: Member = {
        ...member,
        status: updatedStatus,
        adminNotes: updatedNotes,
        reviewedAt: result.member.reviewed_at ?? null,
      };

      if (member.status !== updatedStatus) {
        const actionByStatus: Record<MemberStatus, string> = {
          pending: "Mengembalikan status anggota ke menunggu",
          approved:
            member.status === "rejected"
              ? "Mengaktifkan kembali anggota"
              : "Menyetujui anggota",
          rejected: "Menolak pendaftaran anggota",
        };

        await recordAdminActivity(
          actionByStatus[updatedStatus],
          `Mengubah status keanggotaan "${member.name}" dari "${statusLabels[member.status]}" menjadi "${statusLabels[updatedStatus]}".`
        );
      }

      const previousNotes = member.adminNotes?.trim() ?? "";
      const newNotes = updatedNotes?.trim() ?? "";

      if (previousNotes !== newNotes) {
        await recordAdminActivity(
          "Memperbarui catatan anggota",
          `Memperbarui catatan administrator untuk anggota "${member.name}".`
        );
      }

      setMembers((current) =>
        current.map((item) =>
          item.id === member.id ? updatedMember : item
        )
      );

      setSelectedMember(updatedMember);
      setAdminNotes(updatedMember.adminNotes ?? "");

      setSuccessMessage(
        result.message || "Data anggota berhasil diperbarui."
      );
    } catch (error) {
      console.error("Update status error:", error);

      setErrorMessage(
        getErrorMessage(
          error,
          "Terjadi kesalahan saat memperbarui status."
        )
      );
    } finally {
      setUpdating(false);
      setUpdatingId(null);
    }
  };

  // Menghapus pendaftaran anggota yang ditolak.
  const deleteMember = async (member: Member) => {
    if (updating || deletingId) return;

    if (member.status !== "rejected") {
      setErrorMessage(
        "Hanya pendaftaran anggota berstatus Ditolak yang dapat dihapus."
      );
      return;
    }

    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus data pendaftaran "${member.name}"?\n\nData pendaftaran, file CV, dan file KTP akan dihapus permanen. Akun pengguna dan profilnya tetap dipertahankan.\n\nTindakan ini tidak dapat dibatalkan.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(member.id);
      setErrorMessage("");
      setSuccessMessage("");

      const response = await fetch("/api/admin/anggota", {
        method: "DELETE",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          id: member.id,
        }),
      });

      let result: DeleteApiResponse;

      try {
        result = await response.json();
      } catch {
        throw new Error("Respons server tidak dapat dibaca.");
      }

      if (!response.ok) {
        throw new Error(
          result.error || "Gagal menghapus data anggota."
        );
      }

      setMembers((current) =>
        current.filter((item) => item.id !== member.id)
      );

      if (selectedMember?.id === member.id) {
        setIsModalOpen(false);
        setSelectedMember(null);
        setAdminNotes("");
      }

      setSuccessMessage(
        result.warning
          ? `${result.message ?? "Data pendaftaran berhasil dihapus."} ${result.warning}`
          : result.message || "Data pendaftaran anggota berhasil dihapus."
      );

      await recordAdminActivity(
        "Menghapus data anggota ditolak",
        `Menghapus data pendaftaran anggota "${member.name}" yang berstatus Ditolak.`
      );
    } catch (error) {
      console.error("Delete anggota error:", error);

      setErrorMessage(
        getErrorMessage(
          error,
          "Terjadi kesalahan saat menghapus data anggota."
        )
      );
    } finally {
      setDeletingId(null);
    }
  };

  const statistics = [
    {
      label: "Total Anggota",
      value: members.length,
      description: "Seluruh pendaftar anggota",
      icon: Users,
      iconClass: "bg-[#edf2ed] text-[#153f32]",
      valueClass: "text-[#153f32]",
    },
    {
      label: "Menunggu Persetujuan",
      value: waitingCount,
      description: "Perlu ditinjau administrator",
      icon: Clock3,
      iconClass: "bg-amber-50 text-amber-700",
      valueClass: "text-amber-700",
    },
    {
      label: "Anggota Aktif",
      value: activeCount,
      description: "Anggota yang disetujui",
      icon: CheckCircle2,
      iconClass: "bg-green-50 text-green-700",
      valueClass: "text-green-700",
    },
    {
      label: "Ditolak",
      value: rejectedCount,
      description: "Pendaftaran tidak disetujui",
      icon: XCircle,
      iconClass: "bg-red-50 text-red-600",
      valueClass: "text-red-600",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      {/* SIDEBAR OVERLAY MOBILE */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        id="admin-sidebar"
        aria-label="Navigasi administrator"
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(18rem,85vw)] flex-col bg-[#102f26] text-white shadow-xl transition-transform duration-300 ${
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
          className="flex-1 space-y-7 overflow-y-auto px-4 py-7"
          aria-label="Menu utama"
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
                      onClick={() => setSidebarOpen(false)}
                      aria-current={active ? "page" : undefined}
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
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a]"
          >
            <ExternalLink size={17} />
            <span>Lihat Website</span>
          </Link>

          <form action="/admin/logout" method="POST">
            <button
              type="submit"
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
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
          <header className="flex items-center justify-between gap-3 sm:gap-4">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka menu navigasi"
                aria-controls="admin-sidebar"
                aria-expanded={sidebarOpen}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#e5e8e2] bg-white text-[#153f32] transition hover:bg-[#f4f6f3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] lg:hidden"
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

            {/* NOTIFIKASI DAN PROFIL ADMIN */}
            <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">
              {/* NOTIFICATION BELL */}
              <div className="relative" ref={notificationRef}>
                <button
                  type="button"
                  onClick={() =>
                    setNotificationOpen((previous) => !previous)
                  }
                  aria-label={`Notifikasi anggota, ${waitingCount} pendaftaran menunggu persetujuan`}
                  aria-expanded={notificationOpen}
                  aria-haspopup="dialog"
                  className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e5e8e2] bg-white text-[#153f32] transition hover:bg-[#f4f6f3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32]"
                >
                  <Bell size={19} strokeWidth={1.9} />

                  {waitingCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#f7f7f2] bg-red-600 px-1 text-[10px] font-bold text-white">
                      {waitingCount > 9 ? "9+" : waitingCount}
                    </span>
                  )}
                </button>

                {notificationOpen && (
                  <div
                    role="dialog"
                    aria-label="Ringkasan notifikasi anggota"
                    className="absolute right-0 top-12 z-[70] w-[min(320px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-xl"
                  >
                    <div className="bg-[#153f32] px-5 py-4 text-white">
                      <div className="flex items-center gap-2">
                        <Bell size={17} />
                        <p className="text-sm font-bold">
                          Notifikasi Anggota
                        </p>
                      </div>

                      <p className="mt-1 text-xs leading-5 text-white/70">
                        Ringkasan status pendaftaran anggota yayasan.
                      </p>
                    </div>

                    <div className="space-y-3 p-4">
                      <div className="flex items-center justify-between gap-3 rounded-xl bg-amber-50 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                            <Clock3 size={17} />
                          </span>

                          <div>
                            <p className="text-xs font-semibold text-[#526157]">
                              Menunggu Persetujuan
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#929b94]">
                              Perlu ditinjau
                            </p>
                          </div>
                        </div>

                        <span className="text-xl font-bold tabular-nums text-amber-700">
                          {loading ? "—" : waitingCount}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 rounded-xl bg-green-50 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 text-green-700">
                            <CheckCircle2 size={17} />
                          </span>

                          <div>
                            <p className="text-xs font-semibold text-[#526157]">
                              Anggota Aktif
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#929b94]">
                              Telah disetujui
                            </p>
                          </div>
                        </div>

                        <span className="text-xl font-bold tabular-nums text-green-700">
                          {loading ? "—" : activeCount}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 rounded-xl bg-red-50 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 text-red-600">
                            <XCircle size={17} />
                          </span>

                          <div>
                            <p className="text-xs font-semibold text-[#526157]">
                              Pendaftaran Ditolak
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#929b94]">
                              Tidak disetujui
                            </p>
                          </div>
                        </div>

                        <span className="text-xl font-bold tabular-nums text-red-600">
                          {loading ? "—" : rejectedCount}
                        </span>
                      </div>

                      <Link
                        href="/admin/anggota"
                        onClick={() => setNotificationOpen(false)}
                        className="flex min-h-11 items-center justify-center rounded-xl bg-[#153f32] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#102f26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
                      >
                        Kelola Data Anggota
                      </Link>

                      <p className="text-center text-[10px] leading-4 text-[#929b94]">
                        Ringkasan berdasarkan data anggota yang tersedia.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* ADMIN PROFILE */}
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e5e8e2] bg-[#153f32] text-sm font-bold uppercase text-[#d8b76a]">
                  {adminAvatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={adminAvatarUrl}
                      alt="Foto profil administrator"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    adminName.charAt(0).toUpperCase()
                  )}
                </div>

                <div className="hidden min-w-0 sm:block">
                  <p className="max-w-[160px] truncate text-sm font-bold text-[#153f32] md:max-w-[200px]">
                    {adminInfoLoading ? "Memuat..." : adminName}
                  </p>

                  <p className="text-xs text-[#929b94]">
                    {adminRole}
                  </p>
                </div>
              </div>
            </div>
          </header>

          {/* ERROR MESSAGE */}
          {errorMessage && !isModalOpen && (
            <div
              role="alert"
              className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 sm:flex-row sm:items-center"
            >
              <p className="text-sm leading-6 text-red-700">
                {errorMessage}
              </p>

              <button
                type="button"
                onClick={() => void fetchMembers()}
                disabled={loading}
                className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-red-700 underline disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                Coba Lagi
              </button>
            </div>
          )}

          {/* SUCCESS MESSAGE */}
          {successMessage && !isModalOpen && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm leading-6 text-green-700"
            >
              {successMessage}
            </div>
          )}

          {/* PAGE HEADER */}
          <section className="flex flex-col justify-between gap-5 rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-7">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                Administrator
              </p>

              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#153f32] sm:text-3xl">
                Manajemen Anggota
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b756f]">
                Kelola informasi, pendaftaran, dan status keanggotaan yayasan.
              </p>
            </div>

            <div className="flex min-h-12 shrink-0 items-center justify-center rounded-xl border border-[#e5e8e2] bg-[#f7f7f2] px-5 py-3 text-sm font-semibold text-[#153f32]">
              Total {loading ? "—" : members.length} Anggota
            </div>
          </section>

          {/* STATISTICS */}
          <section
            aria-label="Statistik anggota"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {statistics.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-[#6b756f]">
                      {stat.label}
                    </p>

                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.iconClass}`}
                    >
                      <Icon size={19} />
                    </span>
                  </div>

                  <p
                    className={`mt-4 text-3xl font-bold tabular-nums ${stat.valueClass}`}
                  >
                    {loading ? "—" : stat.value}
                  </p>

                  <p className="mt-1 text-xs text-[#8a948d]">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </section>

          {/* MEMBER LIST */}
          <section className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm">
            <div className="border-b border-[#e5e8e2] px-5 py-5 sm:px-7">
              <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
                <div>
                  <h2 className="text-base font-bold text-[#153f32]">
                    Daftar Anggota
                  </h2>

                  <p className="mt-1 text-sm text-[#6b756f]">
                    Informasi anggota yang mendaftar melalui website.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_210px_auto]">
                  <div className="relative min-w-0">
                    <Search
                      size={17}
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#929b94]"
                    />

                    <input
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Cari nama, email, nomor..."
                      aria-label="Cari anggota"
                      className={`${inputClass} pl-10 sm:w-full`}
                    />
                  </div>

                  <select
                    value={filterStatus}
                    onChange={(event) =>
                      setFilterStatus(event.target.value)
                    }
                    aria-label="Filter status anggota"
                    className={inputClass}
                  >
                    <option value="all">Semua Status</option>
                    <option value="pending">
                      Menunggu Persetujuan
                    </option>
                    <option value="approved">Aktif</option>
                    <option value="rejected">Ditolak</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => void fetchMembers()}
                    disabled={loading || Boolean(deletingId)}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#e5e8e2] bg-white px-4 py-3 text-sm font-semibold text-[#153f32] transition hover:bg-[#edf2ed] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32]"
                  >
                    <RefreshCw
                      size={16}
                      className={loading ? "animate-spin" : ""}
                    />
                    Muat Ulang
                  </button>
                </div>
              </div>
            </div>

            {/* TABLE */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#f8f9f6]">
                  <tr className="text-xs font-semibold text-[#6b756f]">
                    <th scope="col" className="px-6 py-4">
                      Anggota
                    </th>
                    <th scope="col" className="px-5 py-4">
                      Kontak
                    </th>
                    <th scope="col" className="px-5 py-4">
                      Tanggal Daftar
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
                  {loading && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-16 text-center"
                        role="status"
                      >
                        <LoaderCircle
                          size={24}
                          className="mx-auto animate-spin text-[#153f32]"
                        />
                        <p className="mt-3 text-sm text-[#6b756f]">
                          Sedang mengambil data anggota...
                        </p>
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
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] text-sm font-bold uppercase text-[#153f32]">
                              {member.name.charAt(0) || "A"}
                            </div>

                            <div className="min-w-0">
                              <p className="break-words text-sm font-bold text-[#153f32]">
                                {member.name}
                              </p>

                              <p className="mt-1 text-xs text-[#8a948d]">
                                Pendaftar anggota
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="break-all text-sm text-[#526157]">
                            {member.email || "-"}
                          </p>

                          <p className="mt-1 break-words text-xs text-[#8a948d]">
                            {member.phone || "-"}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-[#6b756f]">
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
                              disabled={Boolean(deletingId)}
                              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold text-[#153f32] transition hover:bg-[#dfe9df] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32]"
                            >
                              Detail
                            </button>

                            {member.status === "pending" && (
                              <button
                                type="button"
                                disabled={
                                  Boolean(updatingId) ||
                                  Boolean(deletingId)
                                }
                                onClick={() =>
                                  void updateStatus(member, "approved")
                                }
                                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#153f32] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
                              >
                                {updatingId === member.id
                                  ? "Memproses..."
                                  : "Setujui"}
                              </button>
                            )}

                            {member.status === "rejected" && (
                              <button
                                type="button"
                                disabled={
                                  Boolean(updatingId) ||
                                  Boolean(deletingId)
                                }
                                onClick={() => void deleteMember(member)}
                                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                              >
                                {deletingId === member.id ? (
                                  <LoaderCircle
                                    size={14}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Trash2 size={14} />
                                )}
                                {deletingId === member.id
                                  ? "Menghapus..."
                                  : "Hapus"}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}

                  {!loading && filteredMembers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-16 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2ed] text-[#153f32]">
                          <UserRound size={26} />
                        </div>

                        <h3 className="mt-4 font-semibold text-[#153f32]">
                          {members.length === 0
                            ? "Belum Ada Data Anggota"
                            : "Data Anggota Tidak Ditemukan"}
                        </h3>

                        <p className="mt-1 text-sm leading-6 text-[#6b756f]">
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

            <div className="border-t border-[#e5e8e2] px-5 py-4 text-xs text-[#8a948d] sm:px-6">
              Menampilkan {loading ? "—" : filteredMembers.length} dari{" "}
              {loading ? "—" : members.length} anggota
            </div>
          </section>
        </div>
      </section>

      {/* DETAIL MODAL */}
      {isModalOpen && selectedMember && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#102f26]/60 p-3 backdrop-blur-sm sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="member-modal-title"
            className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[calc(100dvh-2rem)]"
          >
            {/* MODAL HEADER */}
            <div className="flex shrink-0 items-start justify-between border-b border-[#e5e8e2] px-5 py-5 sm:px-8">
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#b18d42]">
                  Manajemen Keanggotaan
                </p>

                <h2
                  id="member-modal-title"
                  className="mt-2 text-xl font-bold text-[#153f32]"
                >
                  Detail Anggota
                </h2>

                <p className="mt-1 text-sm leading-5 text-[#6b756f]">
                  Informasi lengkap pendaftar anggota yayasan.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={updating || Boolean(deletingId)}
                aria-label="Tutup detail anggota"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2f4f0] text-[#6b756f] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32]"
              >
                <X size={19} />
              </button>
            </div>

            {/* MODAL CONTENT */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-8">
              <div className="mb-6 flex min-w-0 items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] text-xl font-bold uppercase text-[#153f32]">
                  {selectedMember.name.charAt(0) || "A"}
                </div>

                <div className="min-w-0">
                  <h3 className="break-words font-bold text-[#153f32]">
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
                  [
                    "Pendidikan Terakhir",
                    selectedMember.education || "-",
                  ],
                  [
                    "Institusi / Sekolah",
                    selectedMember.institution || "-",
                  ],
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
                    className="flex flex-col gap-1 border-b border-[#edf0eb] pb-3 sm:flex-row sm:justify-between sm:gap-4"
                  >
                    <span className="text-xs font-medium text-[#8a948d]">
                      {label}
                    </span>

                    <span className="break-words text-sm font-medium leading-6 text-[#26332e] sm:max-w-[65%] sm:text-right">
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
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                        <FileText size={20} />
                      </span>

                      <div className="min-w-0">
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
                      className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#153f32] px-4 py-2 text-xs font-semibold !text-white transition hover:bg-[#102f26] hover:!text-white active:!text-white visited:!text-white focus:!text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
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

              {/* DOKUMEN KTP */}
              <div className="mt-6">
                <p className="mb-2 text-sm font-semibold text-[#153f32]">
                  Kartu Tanda Penduduk (KTP)
                </p>

                {selectedMember.ktpUrl ? (
                  <div className="flex flex-col gap-3 rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                        <FileText size={20} />
                      </span>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#26332e]">
                          Dokumen KTP Pendaftar
                        </p>
                        <p className="mt-1 text-xs text-[#8a948d]">
                          Dokumen identitas anggota
                        </p>
                      </div>
                    </div>

                    <a
                      href={selectedMember.ktpUrl}
                      className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#153f32] px-4 py-2 text-xs font-semibold !text-white transition hover:bg-[#102f26] hover:!text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
                    >
                      <Download size={15} />
                      Unduh KTP
                    </a>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#dce2da] bg-[#f8f9f6] p-4 text-sm text-[#8a948d]">
                    Dokumen KTP belum tersedia.
                  </div>
                )}
              </div>

              {/* ALASAN MENDAFTAR */}
              <div className="mt-6">
                <p className="mb-2 text-sm font-semibold text-[#153f32]">
                  Alasan Bergabung
                </p>

                <div className="whitespace-pre-line break-words rounded-xl border border-[#e5e8e2] bg-[#f8f9f6] p-4 text-sm leading-6 text-[#526157]">
                  {selectedMember.reason ||
                    "Tidak ada alasan yang diberikan."}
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
                  onChange={(event) =>
                    setAdminNotes(event.target.value)
                  }
                  rows={3}
                  maxLength={2000}
                  disabled={updating || Boolean(deletingId)}
                  placeholder="Tambahkan catatan terkait pendaftaran anggota..."
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-1 text-right text-xs text-[#8a948d]">
                  {adminNotes.length}/2000 karakter
                </p>
              </div>

              {/* SUCCESS MESSAGE */}
              {successMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm leading-6 text-green-700"
                >
                  {successMessage}
                </div>
              )}

              {/* ERROR MESSAGE */}
              {errorMessage && isModalOpen && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                >
                  {errorMessage}
                </div>
              )}

              {/* MODAL ACTIONS */}
              <div className="mt-6 flex flex-col gap-3 border-t border-[#e5e8e2] pt-5">
                {selectedMember.status === "pending" && (
                  <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      disabled={updating || Boolean(deletingId)}
                      onClick={() =>
                        void updateStatus(selectedMember, "rejected")
                      }
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      <XCircle size={16} />
                      Tolak Pendaftaran
                    </button>

                    <button
                      type="button"
                      disabled={updating || Boolean(deletingId)}
                      onClick={() =>
                        void updateStatus(selectedMember, "approved")
                      }
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
                    >
                      {updating ? (
                        <LoaderCircle
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      Setujui Anggota
                    </button>
                  </div>
                )}

                {selectedMember.status === "rejected" && (
                  <>
                    <button
                      type="button"
                      disabled={updating || Boolean(deletingId)}
                      onClick={() =>
                        void updateStatus(selectedMember, "approved")
                      }
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
                    >
                      {updating ? (
                        <LoaderCircle
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      Aktifkan Anggota
                    </button>

                    <button
                      type="button"
                      disabled={updating || Boolean(deletingId)}
                      onClick={() =>
                        void deleteMember(selectedMember)
                      }
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      {deletingId === selectedMember.id ? (
                        <LoaderCircle
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={16} />
                      )}
                      {deletingId === selectedMember.id
                        ? "Menghapus Data..."
                        : "Hapus Data Anggota"}
                    </button>
                  </>
                )}

                {selectedMember.status === "approved" && (
                  <button
                    type="button"
                    disabled={updating || Boolean(deletingId)}
                    onClick={() =>
                      void updateStatus(selectedMember, "pending")
                    }
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm font-semibold text-amber-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    <Clock3 size={16} />
                    Kembalikan ke Menunggu
                  </button>
                )}

                <button
                  type="button"
                  disabled={updating || Boolean(deletingId)}
                  onClick={closeModal}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#e5e8e2] px-5 py-3 text-sm font-semibold text-[#526157] transition hover:bg-[#f7f7f2] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32]"
                >
                  Tutup
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}