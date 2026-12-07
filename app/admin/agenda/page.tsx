"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  MapPin,
  Clock,
  Users,
  Image as ImageIcon,
  Upload,
  Eye,
  EyeOff,
  Menu,
  LayoutDashboard,
  Newspaper,
  Images,
  UserRound,
  Wallet,
  ExternalLink,
  LoaderCircle,
  RefreshCw,
  Bell,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type AgendaStatus = "Draft" | "Dipublikasikan";

type Agenda = {
  id: string;
  title: string;
  category: string;
  description: string;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  location: string | null;
  image_url: string | null;
  quota: number | null;
  status: AgendaStatus;
  created_at: string;
};

type AgendaForm = {
  title: string;
  category: string;
  description: string;
  event_date: string;
  start_time: string;
  end_time: string;
  location: string;
  quota: string;
  status: AgendaStatus;
};

const BUCKET_NAME = "content-images";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const categories = [
  "Sosial dan Kemasyarakatan",
  "Relawan dan Tanggap Bencana",
  "Pendidikan dan Pelatihan Kerja",
  "Pemberdayaan dan Pendampingan UMKM",
  "Pelatihan Kerja ke Jepang",
  "Seminar",
  "Pelatihan",
  "Lainnya",
];

const initialForm: AgendaForm = {
  title: "",
  category: "",
  description: "",
  event_date: "",
  start_time: "",
  end_time: "",
  location: "",
  quota: "",
  status: "Draft",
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

function formatDate(date: string) {
  if (!date) return "-";

  const parsedDate = new Date(`${date}T00:00:00+07:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Tanggal tidak valid";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(parsedDate);
}

function formatTime(time: string | null) {
  if (!time) return "";

  return time.slice(0, 5).replace(":", ".");
}

export default function AdminAgendaPage() {
  const supabase = useMemo(() => createClient(), []);
  const pathname = usePathname();

  const previewObjectUrl = useRef<string | null>(null);
  const notificationRef = useRef<HTMLDivElement | null>(null);

  const [agendas, setAgendas] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [busyAgendaId, setBusyAgendaId] = useState<string | null>(null);

  const [adminName, setAdminName] = useState("Administrator");
  const [adminRole, setAdminRole] = useState("Admin Yayasan");
  const [adminAvatarUrl, setAdminAvatarUrl] = useState<string | null>(null);

  const [notificationOpen, setNotificationOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAgenda, setEditingAgenda] = useState<Agenda | null>(null);

  const [form, setForm] = useState<AgendaForm>(initialForm);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua Kategori");
  const [statusFilter, setStatusFilter] = useState("Semua Status");

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Mencatat aktivitas administrator ke database.
  // Kegagalan pencatatan tidak membatalkan proses utama.
  async function recordAdminActivity(
    action: string,
    description: string
  ) {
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
          category: "Agenda",
          description,
        }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);

        console.error(
          "Gagal mencatat aktivitas administrator:",
          result?.error ?? response.statusText
        );
      }
    } catch (error) {
      console.error("Gagal mengirim aktivitas administrator:", error);
    }
  }

  const clearPreviewObjectUrl = useCallback(() => {
    if (previewObjectUrl.current) {
      URL.revokeObjectURL(previewObjectUrl.current);
      previewObjectUrl.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (previewObjectUrl.current) {
        URL.revokeObjectURL(previewObjectUrl.current);
      }
    };
  }, []);

  const loadAgendas = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const { data, error } = await supabase
        .from("agendas")
        .select("*")
        .order("event_date", { ascending: false });

      if (error) {
        throw error;
      }

      setAgendas((data ?? []) as Agenda[]);
    } catch (error) {
      console.error("Gagal mengambil data agenda:", error);

      setErrorMessage(
        error instanceof Error
          ? `Gagal mengambil data agenda: ${error.message}`
          : "Gagal mengambil data agenda."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void loadAgendas();
  }, [loadAgendas]);

  // Mengambil nama dan role administrator.
  useEffect(() => {
    let active = true;

    const getAdminInfo = async () => {
      try {
        const response = await fetch("/api/admin/role", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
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
        console.error(
          "Gagal mengambil informasi administrator:",
          error
        );
      }
    };

    void getAdminInfo();

    return () => {
      active = false;
    };
  }, []);

  // Mengambil foto profil administrator dari API profil.
  useEffect(() => {
    let active = true;

    const getAdminProfile = async () => {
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
          throw new Error("Gagal mengambil profil administrator.");
        }

        const data = await response.json();

        if (active) {
          setAdminAvatarUrl(
            typeof data.profile?.avatar_url === "string" &&
              data.profile.avatar_url.trim()
              ? data.profile.avatar_url.trim()
              : null
          );
        }
      } catch (error) {
        console.error(
          "Gagal mengambil foto profil administrator:",
          error
        );
      }
    };

    void getAdminProfile();

    return () => {
      active = false;
    };
  }, []);

  // Menutup dropdown notifikasi ketika pengguna mengklik di luar dropdown.
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setNotificationOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Menutup dropdown notifikasi menggunakan tombol Escape.
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setNotificationOpen(false);
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!modalOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) {
        closeModal();
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [modalOpen, saving]);

  const filteredAgendas = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("id-ID");

    return agendas.filter((agenda) => {
      const matchesSearch =
        !keyword ||
        agenda.title.toLocaleLowerCase("id-ID").includes(keyword) ||
        agenda.category.toLocaleLowerCase("id-ID").includes(keyword) ||
        (agenda.location ?? "")
          .toLocaleLowerCase("id-ID")
          .includes(keyword);

      const matchesCategory =
        categoryFilter === "Semua Kategori" ||
        agenda.category === categoryFilter;

      const matchesStatus =
        statusFilter === "Semua Status" ||
        agenda.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [agendas, search, categoryFilter, statusFilter]);

  const publishedCount = agendas.filter(
    (agenda) => agenda.status === "Dipublikasikan"
  ).length;

  const draftCount = agendas.filter(
    (agenda) => agenda.status === "Draft"
  ).length;

  function resetForm() {
    clearPreviewObjectUrl();
    setEditingAgenda(null);
    setForm(initialForm);
    setSelectedImage(null);
    setImagePreview("");
  }

  function openAddModal() {
    resetForm();
    setMessage("");
    setErrorMessage("");
    setModalOpen(true);
  }

  function openEditModal(agenda: Agenda) {
    clearPreviewObjectUrl();

    setEditingAgenda(agenda);

    setForm({
      title: agenda.title,
      category: agenda.category,
      description: agenda.description,
      event_date: agenda.event_date,
      start_time: agenda.start_time ?? "",
      end_time: agenda.end_time ?? "",
      location: agenda.location ?? "",
      quota: agenda.quota?.toString() ?? "",
      status: agenda.status,
    });

    setSelectedImage(null);
    setImagePreview(agenda.image_url ?? "");
    setMessage("");
    setErrorMessage("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    resetForm();
    setMessage("");
    setErrorMessage("");
  }

  function handleInputChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setErrorMessage("");

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setErrorMessage("Format gambar harus JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setErrorMessage("Ukuran gambar maksimal 5 MB.");
      event.target.value = "";
      return;
    }

    clearPreviewObjectUrl();

    const previewUrl = URL.createObjectURL(file);

    previewObjectUrl.current = previewUrl;

    setSelectedImage(file);
    setImagePreview(previewUrl);
  }

  async function uploadImage(file: File): Promise<string> {
    const extensionByType: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };

    const extension = extensionByType[file.type];

    if (!extension) {
      throw new Error("Format gambar tidak didukung.");
    }

    const filePath = `agendas/${crypto.randomUUID()}.${extension}`;

    const { data: uploadData, error: uploadError } =
      await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

    if (uploadError) {
      console.error("Detail error upload poster:", uploadError);

      const message = uploadError.message.toLowerCase();

      if (message.includes("bucket not found")) {
        throw new Error(
          `Bucket "${BUCKET_NAME}" tidak ditemukan di Supabase Storage. Periksa nama bucket dan pastikan bucket tersebut sudah dibuat.`
        );
      }

      if (
        message.includes("row-level security") ||
        message.includes("permission")
      ) {
        throw new Error(
          `Tidak memiliki izin untuk mengunggah poster. Periksa Storage Policies bucket "${BUCKET_NAME}".`
        );
      }

      throw new Error(`Gagal mengunggah poster: ${uploadError.message}`);
    }

    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(uploadData.path);

    return publicUrlData.publicUrl;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");
    setMessage("");

    if (
      !form.title.trim() ||
      !form.category ||
      !form.description.trim() ||
      !form.event_date
    ) {
      setErrorMessage("Mohon lengkapi semua informasi wajib.");
      return;
    }

    if (
      form.start_time &&
      form.end_time &&
      form.end_time < form.start_time
    ) {
      setErrorMessage(
        "Waktu selesai tidak boleh lebih awal dari waktu mulai."
      );
      return;
    }

    let quotaValue: number | null = null;

    if (form.quota.trim()) {
      quotaValue = Number(form.quota);

      if (
        !Number.isSafeInteger(quotaValue) ||
        quotaValue < 1
      ) {
        setErrorMessage(
          "Kuota peserta harus berupa bilangan bulat minimal 1."
        );
        return;
      }
    }

    setSaving(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error(
          "Sesi admin tidak ditemukan. Silakan login kembali."
        );
      }

      let imageUrl = editingAgenda?.image_url ?? null;

      if (selectedImage) {
        imageUrl = await uploadImage(selectedImage);
      }

      const agendaData = {
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        event_date: form.event_date,
        start_time: form.start_time || null,
        end_time: form.end_time || null,
        location: form.location.trim() || null,
        quota: quotaValue,
        image_url: imageUrl,
        status: form.status,
        updated_at: new Date().toISOString(),
      };

      if (editingAgenda) {
        const { error } = await supabase
          .from("agendas")
          .update(agendaData)
          .eq("id", editingAgenda.id);

        if (error) throw error;

        await recordAdminActivity(
          "Mengedit agenda",
          `Memperbarui agenda "${agendaData.title}" dengan status ${agendaData.status}.`
        );

        setMessage("Agenda berhasil diperbarui.");
      } else {
        const { error } = await supabase.from("agendas").insert({
          ...agendaData,
          created_by: user.id,
        });

        if (error) throw error;

        await recordAdminActivity(
          "Menambahkan agenda",
          `Menambahkan agenda baru "${agendaData.title}" dengan status ${agendaData.status}.`
        );

        setMessage("Agenda berhasil ditambahkan.");
      }

      setModalOpen(false);
      resetForm();

      await loadAgendas();
    } catch (error) {
      console.error("Gagal menyimpan agenda:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan agenda."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(agenda: Agenda) {
    if (busyAgendaId || loading) return;

    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus agenda "${agenda.title}"?`
    );

    if (!confirmed) return;

    setBusyAgendaId(agenda.id);
    setErrorMessage("");
    setMessage("");

    try {
      const { error } = await supabase
        .from("agendas")
        .delete()
        .eq("id", agenda.id);

      if (error) throw error;

      await recordAdminActivity(
        "Menghapus agenda",
        `Menghapus agenda "${agenda.title}".`
      );

      setMessage("Agenda berhasil dihapus.");
      await loadAgendas();
    } catch (error) {
      console.error("Gagal menghapus agenda:", error);

      setErrorMessage(
        error instanceof Error
          ? `Gagal menghapus agenda: ${error.message}`
          : "Gagal menghapus agenda."
      );
    } finally {
      setBusyAgendaId(null);
    }
  }

  async function toggleStatus(agenda: Agenda) {
    if (busyAgendaId || loading) return;

    const nextStatus: AgendaStatus =
      agenda.status === "Dipublikasikan"
        ? "Draft"
        : "Dipublikasikan";

    setBusyAgendaId(agenda.id);
    setErrorMessage("");
    setMessage("");

    try {
      const { error } = await supabase
        .from("agendas")
        .update({
          status: nextStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", agenda.id);

      if (error) throw error;

      await recordAdminActivity(
        "Mengubah status publikasi",
        `Mengubah status agenda "${agenda.title}" dari ${agenda.status} menjadi ${nextStatus}.`
      );

      setMessage(`Agenda berhasil diubah menjadi ${nextStatus}.`);
      await loadAgendas();
    } catch (error) {
      console.error("Gagal mengubah status agenda:", error);

      setErrorMessage(
        error instanceof Error
          ? `Gagal mengubah status: ${error.message}`
          : "Gagal mengubah status agenda."
      );
    } finally {
      setBusyAgendaId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f7f2] text-[#26332e]">
      {/* Overlay Sidebar Mobile */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        id="admin-sidebar"
        aria-label="Navigasi administrator"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-[#102f26] text-white shadow-2xl transition-transform duration-300 ${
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
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a] ${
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
            className="flex min-h-11 items-center gap-2 rounded-xl px-3 py-3 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <ExternalLink size={17} />
            Lihat Website
          </Link>

          <form action="/admin/logout" method="POST">
            <button
              type="submit"
              className="mt-1 min-h-11 w-full rounded-xl px-3 py-3 text-left text-sm text-red-300 transition hover:bg-red-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              Keluar dari Admin
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-h-screen lg:pl-72">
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
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e5e8e2] bg-white text-[#153f32] transition hover:bg-[#f4f6f3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18d42] lg:hidden"
              >
                <Menu size={21} />
              </button>

              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                  Administrator Panel
                </p>

                <h1 className="mt-1 text-xl font-bold text-[#153f32] sm:text-2xl">
                  Kelola Agenda
                </h1>
              </div>
            </div>

            <div className="flex min-w-0 shrink-0 items-center gap-3">
              {/* Notifikasi */}
              <div className="relative" ref={notificationRef}>
                <button
                  type="button"
                  onClick={() =>
                    setNotificationOpen((previous) => !previous)
                  }
                  aria-label="Buka notifikasi agenda"
                  aria-expanded={notificationOpen}
                  aria-haspopup="true"
                  className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#e5e8e2] bg-white text-[#52645b] transition hover:bg-[#f3f6f1] hover:text-[#153f32] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18d42]"
                >
                  <Bell size={19} />

                  {draftCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#f7f7f2] bg-red-500 px-1 text-[10px] font-bold text-white">
                      {draftCount > 99 ? "99+" : draftCount}
                    </span>
                  )}
                </button>

                {notificationOpen && (
                  <div
                    role="dialog"
                    aria-label="Ringkasan notifikasi agenda"
                    className="absolute right-0 top-14 z-[70] w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#e8eae3] bg-white shadow-xl"
                  >
                    <div className="flex items-center justify-between border-b border-[#edf0e9] px-5 py-4">
                      <div>
                        <h3 className="text-sm font-bold text-[#153f32]">
                          Notifikasi
                        </h3>
                        <p className="mt-1 text-xs text-[#89928b]">
                          Ringkasan pengelolaan agenda
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setNotificationOpen(false)}
                        aria-label="Tutup notifikasi"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#89928b] transition hover:bg-[#f2f3ed] hover:text-[#26332e]"
                      >
                        <X size={17} />
                      </button>
                    </div>

                    <div className="space-y-3 p-4">
                      <div className="flex items-center justify-between rounded-xl bg-amber-50 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                            <EyeOff size={17} />
                          </span>

                          <div>
                            <p className="text-sm font-semibold text-[#34433a]">
                              Agenda Draft
                            </p>
                            <p className="text-xs text-[#89928b]">
                              Belum dipublikasikan
                            </p>
                          </div>
                        </div>

                        <span className="text-lg font-bold tabular-nums text-amber-700">
                          {draftCount}
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl bg-green-50 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 text-green-700">
                            <Eye size={17} />
                          </span>

                          <div>
                            <p className="text-sm font-semibold text-[#34433a]">
                              Dipublikasikan
                            </p>
                            <p className="text-xs text-[#89928b]">
                              Agenda tampil di website
                            </p>
                          </div>
                        </div>

                        <span className="text-lg font-bold tabular-nums text-green-700">
                          {publishedCount}
                        </span>
                      </div>

                      <div className="rounded-xl border border-[#edf0e9] px-4 py-3">
                        <p className="text-xs leading-5 text-[#89928b]">
                          Informasi ini merupakan ringkasan status agenda
                          saat ini, bukan pemberitahuan aktivitas secara
                          real-time.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter("Draft");
                          setNotificationOpen(false);
                        }}
                        className="flex min-h-10 w-full items-center justify-center rounded-xl bg-[#153f32] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#102f26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
                      >
                        Lihat Agenda Draft
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Foto Profil Administrator */}
              <div
                aria-label={`Administrator ${adminName}`}
                className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#153f32] text-sm font-bold uppercase text-[#d8b76a]"
              >
                {adminAvatarUrl ? (
                  <Image
                    src={adminAvatarUrl}
                    alt="Foto profil administrator"
                    fill
                    sizes="40px"
                    className="object-cover"
                    unoptimized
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
            </div>
          </header>

          {/* Pengantar Halaman */}
          <section className="rounded-2xl border border-[#e8eae3] bg-white p-6 shadow-sm sm:p-7">
            <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
              <div className="min-w-0">
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#b18d42]">
                  Manajemen Kegiatan
                </p>

                <h2 className="text-2xl font-bold tracking-tight text-[#153f32] sm:text-3xl">
                  Agenda Yayasan
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#7b857e]">
                  Kelola informasi agenda, kegiatan, jadwal, dan publikasi
                  aktivitas yayasan.
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Link
                  href="/admin/agenda/peserta"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#dfe5dd] bg-white px-5 py-3 text-sm font-semibold text-[#153f32] transition hover:bg-[#f3f6f1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
                >
                  <Users size={17} />
                  Kelola Peserta
                </Link>

                <button
                  type="button"
                  onClick={openAddModal}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#102f26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
                >
                  <Plus size={18} />
                  Tambah Agenda
                </button>
              </div>
            </div>
          </section>

          {/* Notifikasi */}
          {message && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
            >
              <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-green-600" />
              <p>{message}</p>
            </div>
          )}

          {errorMessage && !modalOpen && (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
            >
              <p>{errorMessage}</p>

              <button
                type="button"
                onClick={() => void loadAgendas()}
                disabled={loading}
                className="inline-flex shrink-0 items-center gap-2 font-semibold underline underline-offset-2 disabled:opacity-50"
              >
                <RefreshCw size={14} />
                Muat ulang
              </button>
            </div>
          )}

          {/* Statistik */}
          <section
            aria-label="Statistik agenda"
            className="grid gap-4 sm:grid-cols-3"
          >
            <div className="rounded-2xl border border-[#e8eae3] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#7b857e]">
                    Total Agenda
                  </p>
                  <p className="mt-3 text-3xl font-bold tabular-nums text-[#153f32]">
                    {agendas.length}
                  </p>
                </div>

                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf3ef] text-[#153f32]">
                  <CalendarDays size={21} />
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e8eae3] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#7b857e]">
                    Dipublikasikan
                  </p>
                  <p className="mt-3 text-3xl font-bold tabular-nums text-green-700">
                    {publishedCount}
                  </p>
                </div>

                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
                  <Eye size={21} />
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e8eae3] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#7b857e]">
                    Draft
                  </p>
                  <p className="mt-3 text-3xl font-bold tabular-nums text-amber-600">
                    {draftCount}
                  </p>
                </div>

                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <EyeOff size={21} />
                </span>
              </div>
            </div>
          </section>

          {/* Filter Agenda */}
          <section
            aria-label="Filter agenda"
            className="rounded-2xl border border-[#e8eae3] bg-white p-4 shadow-sm"
          >
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa29b]"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari judul, kategori, atau lokasi agenda..."
                  aria-label="Cari agenda"
                  className="min-h-11 w-full rounded-xl border border-[#e5e8e1] py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-[#9aa29b] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex">
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  aria-label="Filter berdasarkan kategori"
                  className="min-h-11 w-full rounded-xl border border-[#e5e8e1] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10 lg:w-auto lg:min-w-48"
                >
                  <option value="Semua Kategori">Semua Kategori</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  aria-label="Filter berdasarkan status"
                  className="min-h-11 w-full rounded-xl border border-[#e5e8e1] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10 lg:w-auto lg:min-w-40"
                >
                  <option value="Semua Status">Semua Status</option>
                  <option value="Dipublikasikan">Dipublikasikan</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>
          </section>

          {/* Daftar Agenda */}
          <section className="overflow-hidden rounded-2xl border border-[#e8eae3] bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-[#edf0e9] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <h3 className="font-bold text-[#153f32]">
                  Daftar Agenda
                </h3>
                <p className="mt-1 text-xs text-[#89928b]">
                  Menampilkan {filteredAgendas.length} dari {agendas.length} agenda
                </p>
              </div>

              <button
                type="button"
                onClick={() => void loadAgendas()}
                disabled={loading}
                className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl border border-[#e5e8e1] px-4 text-xs font-semibold text-[#52645b] transition hover:bg-[#f2f4ef] disabled:opacity-50 sm:self-auto"
              >
                <RefreshCw
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                Perbarui Data
              </button>
            </div>

            {loading && agendas.length === 0 ? (
              <div
                className="flex min-h-56 items-center justify-center gap-3 px-5 py-16 text-sm text-[#7b857e]"
                aria-live="polite"
              >
                <LoaderCircle
                  className="animate-spin text-[#153f32]"
                  size={20}
                />
                Memuat data agenda...
              </div>
            ) : filteredAgendas.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <CalendarDays
                  size={38}
                  className="mx-auto text-[#b7c0b8]"
                />

                <p className="mt-3 font-semibold text-[#526057]">
                  {search ||
                  categoryFilter !== "Semua Kategori" ||
                  statusFilter !== "Semua Status"
                    ? "Agenda tidak ditemukan"
                    : "Belum ada agenda"}
                </p>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#929b94]">
                  {search ||
                  categoryFilter !== "Semua Kategori" ||
                  statusFilter !== "Semua Status"
                    ? "Coba ubah kata kunci atau filter pencarian."
                    : "Tambahkan agenda pertama yayasan melalui tombol Tambah Agenda."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#edf0e9]">
                {filteredAgendas.map((agenda) => {
                  const actionBusy = busyAgendaId === agenda.id;

                  return (
                    <article
                      key={agenda.id}
                      className="flex flex-col gap-4 p-4 transition hover:bg-[#fbfcf9] sm:p-5 xl:flex-row xl:items-center"
                    >
                      <div className="h-44 w-full shrink-0 overflow-hidden rounded-xl bg-[#f0f2ec] sm:h-48 xl:h-28 xl:w-40">
                        {agenda.image_url ? (
                          <img
                            src={agenda.image_url}
                            alt={`Poster ${agenda.title}`}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#a1aaa2]">
                            <ImageIcon size={30} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="max-w-full rounded-full bg-[#edf3ef] px-3 py-1 text-[11px] font-semibold text-[#153f32]">
                            {agenda.category}
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                              agenda.status === "Dipublikasikan"
                                ? "bg-green-50 text-green-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {agenda.status}
                          </span>
                        </div>

                        <h4 className="break-words text-base font-bold text-[#26332e]">
                          {agenda.title}
                        </h4>

                        <p className="mt-1 line-clamp-2 break-words text-sm leading-6 text-[#7b857e]">
                          {agenda.description}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#7b857e]">
                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={14} className="shrink-0" />
                            {formatDate(agenda.event_date)}
                          </span>

                          {(agenda.start_time || agenda.end_time) && (
                            <span className="flex items-center gap-1.5">
                              <Clock size={14} className="shrink-0" />
                              {formatTime(agenda.start_time)}
                              {agenda.end_time
                                ? ` - ${formatTime(agenda.end_time)}`
                                : ""}
                            </span>
                          )}

                          {agenda.location && (
                            <span className="flex min-w-0 items-center gap-1.5">
                              <MapPin size={14} className="shrink-0" />
                              <span className="break-words">
                                {agenda.location}
                              </span>
                            </span>
                          )}

                          {agenda.quota !== null && (
                            <span className="flex items-center gap-1.5">
                              <Users size={14} className="shrink-0" />
                              Kuota {agenda.quota} peserta
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 border-t border-[#edf0e9] pt-3 xl:flex-col xl:border-0 xl:pt-0">
                        <button
                          type="button"
                          onClick={() => void toggleStatus(agenda)}
                          disabled={Boolean(busyAgendaId) || loading}
                          title={
                            agenda.status === "Dipublikasikan"
                              ? "Jadikan Draft"
                              : "Publikasikan"
                          }
                          aria-label={
                            agenda.status === "Dipublikasikan"
                              ? `Jadikan ${agenda.title} sebagai draft`
                              : `Publikasikan ${agenda.title}`
                          }
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e5e8e1] text-[#647168] transition hover:bg-[#edf3ef] hover:text-[#153f32] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32]"
                        >
                          {actionBusy ? (
                            <LoaderCircle
                              size={17}
                              className="animate-spin"
                            />
                          ) : agenda.status === "Dipublikasikan" ? (
                            <EyeOff size={17} />
                          ) : (
                            <Eye size={17} />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(agenda)}
                          disabled={Boolean(busyAgendaId) || loading}
                          title="Edit agenda"
                          aria-label={`Edit ${agenda.title}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e5e8e1] text-[#647168] transition hover:bg-[#edf3ef] hover:text-[#153f32] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32]"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleDelete(agenda)}
                          disabled={Boolean(busyAgendaId) || loading}
                          title="Hapus agenda"
                          aria-label={`Hapus ${agenda.title}`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-100 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Modal Tambah / Edit Agenda */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/50 px-3 py-4 backdrop-blur-sm sm:px-4 sm:py-8"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="agenda-modal-title"
            className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#edf0e9] px-5 py-4 sm:px-6 sm:py-5">
              <div className="min-w-0">
                <h2
                  id="agenda-modal-title"
                  className="font-bold text-[#153f32]"
                >
                  {editingAgenda ? "Edit Agenda" : "Tambah Agenda"}
                </h2>

                <p className="mt-1 text-xs leading-5 text-[#89928b]">
                  Lengkapi informasi agenda yayasan.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#89928b] transition hover:bg-[#f2f3ed] hover:text-[#26332e] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32]"
                aria-label="Tutup modal"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="max-h-[calc(100dvh-7rem)] space-y-5 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6"
            >
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                >
                  {errorMessage}
                </div>
              )}

              {/* Poster */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#34433a]">
                  Poster / Foto Agenda
                </label>

                <div className="flex min-h-44 items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#d9dfd6] bg-[#fafbf8] sm:min-h-48">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Preview poster agenda"
                      className="max-h-64 w-full object-contain"
                    />
                  ) : (
                    <div className="px-4 py-10 text-center text-[#a0aaa1]">
                      <ImageIcon size={35} className="mx-auto" />
                      <p className="mt-2 text-xs">
                        Belum ada poster yang dipilih
                      </p>
                    </div>
                  )}
                </div>

                <label className="mt-3 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#cbd5ca] bg-[#f8f9f5] px-3 py-3 transition hover:bg-[#f0f3ec] sm:px-4">
                  <span className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#153f32] px-3 py-2 text-xs font-semibold text-white">
                    <Upload size={14} />
                    Pilih File
                  </span>

                  <span className="min-w-0 truncate text-xs text-[#69756d]">
                    {selectedImage?.name ||
                      (editingAgenda?.image_url
                        ? "Gunakan poster saat ini atau pilih poster baru"
                        : "Pilih gambar poster agenda")}
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="sr-only"
                    aria-label="Pilih poster agenda"
                  />
                </label>

                <p className="mt-2 text-[11px] leading-5 text-[#89928b]">
                  Format gambar JPG, PNG, atau WebP. Maksimal 5 MB.
                </p>
              </div>

              {/* Judul */}
              <div>
                <label
                  htmlFor="title"
                  className="mb-2 block text-xs font-semibold text-[#34433a]"
                >
                  Judul Agenda *
                </label>

                <input
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={handleInputChange}
                  required
                  maxLength={150}
                  placeholder="Masukkan judul agenda"
                  className="min-h-11 w-full rounded-xl border border-[#dfe4dc] px-4 py-3 text-sm outline-none transition placeholder:text-[#a0aaa1] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                />
              </div>

              {/* Kategori */}
              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-xs font-semibold text-[#34433a]"
                >
                  Kategori Agenda *
                </label>

                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleInputChange}
                  required
                  className="min-h-11 w-full rounded-xl border border-[#dfe4dc] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                >
                  <option value="">Pilih kategori agenda</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Deskripsi */}
              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-xs font-semibold text-[#34433a]"
                >
                  Deskripsi Agenda *
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleInputChange}
                  required
                  rows={4}
                  maxLength={10000}
                  placeholder="Tuliskan deskripsi lengkap agenda..."
                  className="w-full resize-y rounded-xl border border-[#dfe4dc] px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-[#a0aaa1] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                />
              </div>

              {/* Detail Agenda */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="event_date"
                    className="mb-2 block text-xs font-semibold text-[#34433a]"
                  >
                    Tanggal Agenda *
                  </label>

                  <input
                    id="event_date"
                    name="event_date"
                    type="date"
                    value={form.event_date}
                    onChange={handleInputChange}
                    required
                    className="min-h-11 w-full rounded-xl border border-[#dfe4dc] px-4 py-3 text-sm outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="location"
                    className="mb-2 block text-xs font-semibold text-[#34433a]"
                  >
                    Lokasi Agenda
                  </label>

                  <input
                    id="location"
                    name="location"
                    value={form.location}
                    onChange={handleInputChange}
                    maxLength={250}
                    placeholder="Contoh: Jakarta Barat"
                    className="min-h-11 w-full rounded-xl border border-[#dfe4dc] px-4 py-3 text-sm outline-none transition placeholder:text-[#a0aaa1] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="start_time"
                    className="mb-2 block text-xs font-semibold text-[#34433a]"
                  >
                    Waktu Mulai
                  </label>

                  <input
                    id="start_time"
                    name="start_time"
                    type="time"
                    value={form.start_time}
                    onChange={handleInputChange}
                    className="min-h-11 w-full rounded-xl border border-[#dfe4dc] px-4 py-3 text-sm outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="end_time"
                    className="mb-2 block text-xs font-semibold text-[#34433a]"
                  >
                    Waktu Selesai
                  </label>

                  <input
                    id="end_time"
                    name="end_time"
                    type="time"
                    value={form.end_time}
                    onChange={handleInputChange}
                    className="min-h-11 w-full rounded-xl border border-[#dfe4dc] px-4 py-3 text-sm outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="quota"
                    className="mb-2 block text-xs font-semibold text-[#34433a]"
                  >
                    Kuota Peserta
                  </label>

                  <input
                    id="quota"
                    name="quota"
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    value={form.quota}
                    onChange={handleInputChange}
                    placeholder="Contoh: 50"
                    className="min-h-11 w-full rounded-xl border border-[#dfe4dc] px-4 py-3 text-sm outline-none transition placeholder:text-[#a0aaa1] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="status"
                    className="mb-2 block text-xs font-semibold text-[#34433a]"
                  >
                    Status Publikasi
                  </label>

                  <select
                    id="status"
                    name="status"
                    value={form.status}
                    onChange={handleInputChange}
                    className="min-h-11 w-full rounded-xl border border-[#dfe4dc] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Dipublikasikan">
                      Dipublikasikan
                    </option>
                  </select>
                </div>
              </div>

              {/* Tombol Form */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#edf0e9] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="min-h-11 rounded-xl border border-[#dfe4dc] px-5 py-3 text-sm font-semibold text-[#526057] transition hover:bg-[#f5f6f2] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32]"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#153f32] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
                >
                  {saving && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}

                  {saving
                    ? "Menyimpan..."
                    : editingAgenda
                      ? "Simpan Perubahan"
                      : "Simpan Agenda"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}