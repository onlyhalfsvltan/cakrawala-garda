
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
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
  Search,
  Plus,
  Pencil,
  Trash2,
  Eye,
  RefreshCw,
  X,
  Clock,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type News = {
  id: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  content: string;
  image_url: string | null;
  status: "Dipublikasikan" | "Draft";
  uploaded_at: string;
  published_at: string | null;
  updated_at: string;
};

type NewsForm = {
  title: string;
  category: string;
  date: string;
  excerpt: string;
  content: string;
};

const emptyForm: NewsForm = {
  title: "",
  category: "Sosial",
  date: "",
  excerpt: "",
  content: "",
};

const categories = [
  "Sosial",
  "Kemanusiaan",
  "Pendidikan",
  "Pemberdayaan UMKM",
  "Informasi Yayasan",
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

const BUCKET_NAME = "content-images";

function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset();

  return new Date(now.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
}

function formatDate(date: string) {
  if (!date) return "Tanggal belum ditentukan";

  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

// FORMAT TANGGAL DAN JAM WIB
function formatDateTime(date: string | null) {
  if (!date) return "Belum tersedia";

  return (
    new Date(date).toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }) + " WIB"
  );
}

function getStoragePath(imageUrl: string | null) {
  if (!imageUrl) return null;

  const marker = `/storage/v1/object/public/${BUCKET_NAME}/`;
  const index = imageUrl.indexOf(marker);

  if (index === -1) return null;

  return imageUrl
    .slice(index + marker.length)
    .split("?")[0]
    .split("/")
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    })
    .join("/");
}

export default function AdminNewsPage() {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [supabase] = useState(() => createClient());

  // IDENTITAS ADMINISTRATOR
  const [adminName, setAdminName] = useState("Administrator");
  const [adminRole, setAdminRole] = useState("Admin Yayasan");

  const [news, setNews] = useState<News[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua Kategori");
  const [statusFilter, setStatusFilter] = useState("Semua Status");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewNews, setPreviewNews] = useState<News | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<NewsForm>(emptyForm);
  const [coverImage, setCoverImage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // MENGAMBIL DATA BERITA
  const fetchNews = useCallback(async () => {
    setIsLoading(true);
    setPageError("");

    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      setPageError(`Gagal mengambil data berita: ${error.message}`);
      setNews([]);
    } else {
      setNews((data ?? []) as News[]);
    }

    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  // MENGAMBIL IDENTITAS ADMINISTRATOR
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

  // STATISTIK
  const publishedCount = news.filter(
    (item) => item.status === "Dipublikasikan"
  ).length;

  const draftCount = news.length - publishedCount;

  // FILTER DAN PENCARIAN
  const filteredNews = news.filter((item) => {
    const query = searchQuery.toLowerCase().trim();

    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.excerpt.toLowerCase().includes(query) ||
      item.content.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    const matchesCategory =
      categoryFilter === "Semua Kategori" ||
      item.category === categoryFilter;

    const matchesStatus =
      statusFilter === "Semua Status" ||
      item.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("Semua Kategori");
    setStatusFilter("Semua Status");
  };

  // TAMBAH BERITA
  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      ...emptyForm,
      date: getLocalDate(),
    });
    setCoverImage("");
    setSelectedFile(null);
    setImageError("");
    setPageError("");
    setIsModalOpen(true);
  };

  // EDIT BERITA
  const openEditModal = (item: News) => {
    setEditingId(item.id);

    setFormData({
      title: item.title,
      category: item.category,
      date: item.date,
      excerpt: item.excerpt,
      content: item.content,
    });

    setCoverImage(item.image_url ?? "");
    setSelectedFile(null);
    setImageError("");
    setPageError("");
    setIsModalOpen(true);
  };

  // PILIH GAMBAR
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("File harus berupa gambar.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("Ukuran gambar maksimal 5 MB.");
      e.target.value = "";
      return;
    }

    if (coverImage.startsWith("blob:")) {
      URL.revokeObjectURL(coverImage);
    }

    setSelectedFile(file);
    setCoverImage(URL.createObjectURL(file));
    setImageError("");
    e.target.value = "";
  };

  // HAPUS GAMBAR DARI FORM
  const removeImage = () => {
    if (coverImage.startsWith("blob:")) {
      URL.revokeObjectURL(coverImage);
    }

    setCoverImage("");
    setSelectedFile(null);
    setImageError("");
  };

  // TUTUP MODAL
  const closeModal = () => {
    if (coverImage.startsWith("blob:")) {
      URL.revokeObjectURL(coverImage);
    }

    setIsModalOpen(false);
    setEditingId(null);
    setFormData(emptyForm);
    setCoverImage("");
    setSelectedFile(null);
    setImageError("");
  };

  // UPLOAD GAMBAR
  const uploadImage = async (file: File, userId: string) => {
    const safeFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");

    const filePath = `berita/${userId}/${crypto.randomUUID()}-${safeFileName}`;

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) {
      throw new Error(`Gagal mengunggah gambar: ${error.message}`);
    }

    const { data } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    return {
      imageUrl: data.publicUrl,
      filePath,
    };
  };

  // SIMPAN BERITA
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setPageError("Judul berita wajib diisi.");
      return;
    }

    if (!formData.excerpt.trim() || !formData.content.trim()) {
      setPageError("Ringkasan dan isi berita wajib diisi.");
      return;
    }

    setIsSaving(true);
    setPageError("");
    setSuccessMessage("");

    let uploadedFilePath: string | null = null;

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error(
          "Sesi login tidak ditemukan. Silakan login kembali sebagai admin."
        );
      }

      const existingNews =
        editingId !== null
          ? news.find((item) => item.id === editingId)
          : null;

      let imageUrl: string | null = coverImage || null;

      if (selectedFile) {
        const uploaded = await uploadImage(selectedFile, user.id);

        imageUrl = uploaded.imageUrl;
        uploadedFilePath = uploaded.filePath;
      }

      const payload = {
        title: formData.title.trim(),
        category: formData.category,
        date: formData.date || getLocalDate(),
        excerpt: formData.excerpt.trim(),
        content: formData.content.trim(),
        image_url: imageUrl,
      };

      if (editingId !== null) {
        const { error } = await supabase
          .from("articles")
          .update(payload)
          .eq("id", editingId);

        if (error) {
          throw new Error(`Gagal memperbarui berita: ${error.message}`);
        }

        if (
          existingNews?.image_url &&
          existingNews.image_url !== imageUrl
        ) {
          const oldPath = getStoragePath(existingNews.image_url);

          if (oldPath) {
            const { error: removeError } = await supabase.storage
              .from(BUCKET_NAME)
              .remove([oldPath]);

            if (removeError) {
              console.error("Gagal menghapus gambar lama:", removeError);
            }
          }
        }

        setSuccessMessage("Berita berhasil diperbarui.");
      } else {
        const { error } = await supabase.from("articles").insert({
          ...payload,
          status: "Draft",
          created_by: user.id,
        });

        if (error) {
          throw new Error(`Gagal menambahkan berita: ${error.message}`);
        }

        setSuccessMessage("Berita berhasil ditambahkan sebagai Draft.");
      }

      closeModal();
      await fetchNews();
    } catch (error) {
      if (uploadedFilePath) {
        await supabase.storage
          .from(BUCKET_NAME)
          .remove([uploadedFilePath]);
      }

      setPageError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan berita."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // UBAH STATUS
  const toggleStatus = async (item: News) => {
    const newStatus =
      item.status === "Dipublikasikan"
        ? "Draft"
        : "Dipublikasikan";

    setPageError("");
    setSuccessMessage("");

    const { error } = await supabase
      .from("articles")
      .update({ status: newStatus })
      .eq("id", item.id);

    if (error) {
      setPageError(`Gagal mengubah status: ${error.message}`);
      return;
    }

    setSuccessMessage(
      newStatus === "Dipublikasikan"
        ? "Berita berhasil dipublikasikan."
        : "Berita berhasil dijadikan Draft."
    );

    await fetchNews();
  };

  // HAPUS BERITA
  const handleDelete = async (item: News) => {
    const confirmed = window.confirm(
      `Yakin ingin menghapus berita "${item.title}"?`
    );

    if (!confirmed) return;

    setPageError("");
    setSuccessMessage("");

    const { error } = await supabase
      .from("articles")
      .delete()
      .eq("id", item.id);

    if (error) {
      setPageError(`Gagal menghapus berita: ${error.message}`);
      return;
    }

    const imagePath = getStoragePath(item.image_url);

    if (imagePath) {
      const { error: storageError } = await supabase.storage
        .from(BUCKET_NAME)
        .remove([imagePath]);

      if (storageError) {
        console.error("Gagal menghapus gambar:", storageError);
      }
    }

    setSuccessMessage("Berita berhasil dihapus.");
    await fetchNews();
  };

  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      {/* MOBILE OVERLAY */}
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
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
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
            className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <ExternalLink size={17} />
            Lihat Website
          </Link>

          <form action="/admin/logout" method="POST">
            <button
              type="submit"
              className="mt-1 w-full rounded-xl px-3 py-3 text-left text-sm text-red-300 transition hover:bg-red-500/10"
            >
              Keluar dari Admin
            </button>
          </form>

          <p className="mt-4 px-3 text-[10px] text-white/40">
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
                  Kelola Berita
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
                Manajemen Konten
              </p>

              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#153f32] sm:text-3xl">
                Kelola Berita
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#6b756f]">
                Kelola informasi, artikel, dan berita terbaru yayasan.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white shadow-sm transition hover:bg-[#102f26]"
            >
              <Plus size={18} />
              Tambah Berita
            </button>
          </div>

          {/* NOTIFICATIONS */}
          {pageError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              {pageError}
            </div>
          )}

          {successMessage && (
            <div className="rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700">
              {successMessage}
            </div>
          )}

          {/* STATISTICS */}
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                label: "Total Berita",
                value: news.length,
                note: "Seluruh artikel berita",
                icon: <Newspaper size={19} />,
                style: "bg-[#edf2ed] text-[#153f32]",
              },
              {
                label: "Dipublikasikan",
                value: publishedCount,
                note: "Tampil di website",
                icon: <Eye size={19} />,
                style: "bg-green-50 text-green-700",
              },
              {
                label: "Draft",
                value: draftCount,
                note: "Belum dipublikasikan",
                icon: <Pencil size={19} />,
                style: "bg-amber-50 text-amber-700",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-[#6b756f]">
                    {stat.label}
                  </p>

                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.style}`}
                  >
                    {stat.icon}
                  </span>
                </div>

                <p className="mt-4 text-3xl font-bold text-[#153f32]">
                  {stat.value}
                </p>

                <p className="mt-1 text-xs text-[#8a948d]">
                  {stat.note}
                </p>
              </div>
            ))}
          </div>

          {/* NEWS LIST */}
          <div className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-[#e5e8e2] px-6 py-5 sm:flex-row sm:items-center sm:px-7">
              <div>
                <h2 className="text-base font-bold text-[#153f32]">
                  Daftar Berita Yayasan
                </h2>
                <p className="mt-1 text-sm text-[#6b756f]">
                  Informasi berita yang dikelola untuk website yayasan.
                </p>
              </div>

              <button
                type="button"
                onClick={fetchNews}
                disabled={isLoading}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#e5e8e2] px-4 py-2 text-xs font-semibold text-[#526157] transition hover:bg-[#f2f5f0] disabled:opacity-50"
              >
                <RefreshCw size={14} />
                {isLoading ? "Memuat..." : "Refresh"}
              </button>
            </div>

            {/* SEARCH AND FILTER */}
            <div className="border-b border-[#e5e8e2] bg-[#fcfcfa] p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-semibold text-[#59665e]">
                    Cari Berita
                  </label>

                  <div className="relative">
                    <Search
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9ca59e]"
                    />

                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari judul, ringkasan, atau isi berita..."
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#59665e]">
                    Filter Kategori
                  </label>

                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className={inputClass}
                  >
                    <option value="Semua Kategori">Semua Kategori</option>

                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#59665e]">
                    Filter Status
                  </label>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className={inputClass}
                  >
                    <option value="Semua Status">Semua Status</option>
                    <option value="Draft">Draft</option>
                    <option value="Dipublikasikan">Dipublikasikan</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <p className="text-xs text-[#6b756f]">
                  Menampilkan{" "}
                  <span className="font-bold text-[#153f32]">
                    {filteredNews.length}
                  </span>{" "}
                  dari{" "}
                  <span className="font-bold text-[#153f32]">
                    {news.length}
                  </span>{" "}
                  berita
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#153f32] transition hover:text-[#b18d42]"
                >
                  <X size={14} />
                  Reset Filter
                </button>
              </div>
            </div>

            {/* NEWS ITEMS */}
            <div className="divide-y divide-[#edf0eb]">
              {isLoading ? (
                <div className="px-6 py-16 text-center text-sm text-[#6b756f]">
                  Memuat data berita dari Supabase...
                </div>
              ) : filteredNews.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2ed] text-[#153f32]">
                    {news.length === 0 ? (
                      <Newspaper size={25} />
                    ) : (
                      <Search size={25} />
                    )}
                  </div>

                  <h3 className="mt-4 font-semibold text-[#153f32]">
                    {news.length === 0
                      ? "Belum Ada Berita"
                      : "Berita Tidak Ditemukan"}
                  </h3>

                  <p className="mt-1 text-sm text-[#6b756f]">
                    {news.length === 0
                      ? "Silakan tambahkan berita terbaru yayasan."
                      : "Coba ubah kata kunci atau filter pencarian."}
                  </p>

                  {news.length === 0 ? (
                    <button
                      type="button"
                      onClick={openAddModal}
                      className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#153f32] px-5 py-2 text-sm font-semibold !text-white hover:bg-[#102f26]"
                    >
                      <Plus size={16} />
                      Tambah Berita
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-5 text-sm font-semibold text-[#153f32] hover:text-[#b18d42]"
                    >
                      Reset Pencarian
                    </button>
                  )}
                </div>
              ) : (
                filteredNews.map((item, index) => (
                  <article
                    key={item.id}
                    className="p-5 transition hover:bg-[#fcfcfa] sm:p-6"
                  >
                    <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                      <div className="flex min-w-0 flex-1 gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] text-sm font-bold text-[#153f32]">
                          {String(index + 1).padStart(2, "0")}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold leading-6 text-[#153f32] sm:text-base">
                            {item.title}
                          </h3>

                          <p className="mt-1 text-xs font-semibold text-[#b18d42]">
                            {item.category}
                          </p>

                          <p className="mt-2 text-xs text-[#8a948d]">
                            Tanggal artikel: {formatDate(item.date)}
                          </p>

                          {/* INFORMASI WAKTU */}
                          <div className="mt-3 grid gap-2 rounded-xl bg-[#f7f8f5] p-3 text-xs sm:grid-cols-2">
                            <div>
                              <p className="font-semibold text-[#59665e]">
                                <Clock size={12} className="mr-1 inline" />
                                Diunggah
                              </p>
                              <p className="mt-1 text-[#6b756f]">
                                {formatDateTime(item.uploaded_at)}
                              </p>
                            </div>

                            <div>
                              <p className="font-semibold text-[#59665e]">
                                <CalendarDays
                                  size={12}
                                  className="mr-1 inline"
                                />
                                Dipublikasikan
                              </p>
                              <p className="mt-1 text-[#6b756f]">
                                {item.published_at
                                  ? formatDateTime(item.published_at)
                                  : "Belum dipublikasikan"}
                              </p>
                            </div>

                            <div className="sm:col-span-2">
                              <p className="font-semibold text-[#59665e]">
                                Terakhir diperbarui
                              </p>
                              <p className="mt-1 text-[#6b756f]">
                                {formatDateTime(item.updated_at)}
                              </p>
                            </div>
                          </div>

                          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6b756f]">
                            {item.excerpt}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                item.status === "Dipublikasikan"
                                  ? "bg-green-50 text-green-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {item.status}
                            </span>

                            <span className="rounded-full bg-[#f2f4f0] px-3 py-1.5 text-xs font-medium text-[#59665e]">
                              {item.image_url
                                ? "Sampul tersedia"
                                : "Belum ada sampul"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {item.image_url && (
                        <div className="w-full shrink-0 overflow-hidden rounded-xl border border-[#e5e8e2] sm:max-w-[150px] xl:w-[150px]">
                          <img
                            src={item.image_url}
                            alt={`Sampul ${item.title}`}
                            className="aspect-video w-full object-cover"
                          />
                        </div>
                      )}

                      <div className="flex w-full flex-wrap gap-2 border-t border-[#edf0eb] pt-4 xl:w-auto xl:shrink-0 xl:justify-end xl:border-0 xl:pt-0">
                        <button
                          type="button"
                          onClick={() => toggleStatus(item)}
                          className="inline-flex min-h-10 flex-1 items-center justify-center whitespace-nowrap rounded-lg border border-[#dce4dc] bg-white px-3 py-2 text-xs font-semibold !text-[#526157] transition hover:border-[#153f32] hover:bg-[#f2f5f0] hover:!text-[#153f32] sm:flex-none sm:px-4"
                        >
                          {item.status === "Dipublikasikan"
                            ? "Jadikan Draft"
                            : "Publikasikan"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setPreviewNews(item)}
                          className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-[#e5e8e2] bg-white px-4 py-2 text-xs font-semibold text-[#526157] transition hover:bg-[#f2f5f0] sm:flex-none"
                        >
                          <Eye size={14} />
                          Preview
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold !text-[#153f32] transition hover:bg-[#dfe9df] sm:flex-none"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-xs font-semibold !text-red-600 transition hover:bg-red-100 sm:flex-none"
                        >
                          <Trash2 size={14} />
                          Hapus
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>

          {/* FOOTER */}
          <footer className="border-t border-[#e2e7e1] pt-5 text-center text-xs text-[#929b94]">
            © 2026 Yayasan Cakrawala Garda Indonesia. Administrator Panel.
          </footer>
        </div>
      </section>

      {/* PREVIEW BERITA */}
      {previewNews && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#102f26]/70 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e5e8e2] bg-white px-6 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#b18d42]">
                  Pratinjau Berita
                </p>
                <h2 className="mt-1 font-bold text-[#153f32]">
                  Tampilan Artikel
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setPreviewNews(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f2f4f0] text-xl text-[#59665e] hover:bg-red-50 hover:text-red-600"
                aria-label="Tutup preview"
              >
                ×
              </button>
            </div>

            <article>
              <div className="bg-[#153f32] px-6 py-12 text-white sm:px-10 sm:py-16">
                <span className="inline-block rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-[#d8b76a]">
                  {previewNews.category}
                </span>

                <h1 className="mt-6 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl">
                  {previewNews.title}
                </h1>

                <p className="mt-5 text-sm text-white/65">
                  {formatDate(previewNews.date)}
                </p>

                <div className="mt-4">
                  <span
                    className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                      previewNews.status === "Dipublikasikan"
                        ? "bg-green-100 text-green-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {previewNews.status}
                  </span>
                </div>
              </div>

              <div className="mx-auto max-w-3xl px-6 py-10 sm:px-10">
                {previewNews.image_url && (
                  <div className="mb-8 overflow-hidden rounded-2xl">
                    <img
                      src={previewNews.image_url}
                      alt={previewNews.title}
                      className="max-h-[450px] w-full object-cover"
                    />
                  </div>
                )}

                <div className="mb-8 grid gap-3 rounded-xl border border-[#e5e8e2] bg-[#fcfcfa] p-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-[#8a948d]">
                      Tanggal dan jam upload
                    </p>
                    <p className="mt-1 font-medium text-[#153f32]">
                      {formatDateTime(previewNews.uploaded_at)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#8a948d]">
                      Tanggal dan jam publikasi
                    </p>
                    <p className="mt-1 font-medium text-[#153f32]">
                      {previewNews.published_at
                        ? formatDateTime(previewNews.published_at)
                        : "Belum dipublikasikan"}
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-xs font-semibold text-[#8a948d]">
                      Terakhir diperbarui
                    </p>
                    <p className="mt-1 font-medium text-[#153f32]">
                      {formatDateTime(previewNews.updated_at)}
                    </p>
                  </div>
                </div>

                <div className="mb-8 border-l-4 border-[#d8b76a] bg-[#f7f7f2] px-6 py-5">
                  <p className="text-lg font-medium leading-8 text-[#526157]">
                    {previewNews.excerpt}
                  </p>
                </div>

                <div className="whitespace-pre-line text-base leading-8 text-[#526157]">
                  {previewNews.content}
                </div>
              </div>
            </article>

            <div className="sticky bottom-0 flex flex-col-reverse justify-between gap-3 border-t border-[#e5e8e2] bg-white px-6 py-4 sm:flex-row sm:items-center">
              <p className="text-xs text-[#8a948d]">
                Ini adalah pratinjau tampilan artikel.
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const item = previewNews;
                    setPreviewNews(null);
                    openEditModal(item);
                  }}
                  className="rounded-lg border border-[#e5e8e2] px-4 py-2.5 text-xs font-semibold text-[#153f32] hover:bg-[#f2f5f0]"
                >
                  Edit Berita
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewNews(null)}
                  className="rounded-lg bg-[#153f32] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#102f26]"
                >
                  Tutup Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#102f26]/60 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* MODAL HEADER */}
            <div className="flex items-start justify-between border-b border-[#e5e8e2] px-6 py-5 sm:px-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#b18d42]">
                  Manajemen Berita
                </p>

                <h2 className="mt-2 text-xl font-bold text-[#153f32]">
                  {editingId !== null ? "Edit Berita" : "Tambah Berita"}
                </h2>

                <p className="mt-1 text-sm text-[#6b756f]">
                  Lengkapi informasi berita yayasan.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2f4f0] text-xl !text-[#6b756f] transition hover:bg-red-50 hover:!text-red-600"
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            {/* MODAL FORM */}
            <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Judul Berita
                </label>

                <input
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Masukkan judul berita"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                    Kategori
                  </label>

                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        category: e.target.value,
                      })
                    }
                    className={inputClass}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                    Tanggal Artikel
                  </label>

                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className={inputClass}
                  />
                  <p className="mt-1 text-xs text-[#8a948d]">
                    Tanggal ini dapat ditentukan oleh admin.
                  </p>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Ringkasan Berita
                </label>

                <textarea
                  required
                  rows={3}
                  value={formData.excerpt}
                  onChange={(e) =>
                    setFormData({ ...formData, excerpt: e.target.value })
                  }
                  placeholder="Tuliskan ringkasan singkat berita..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Isi Berita
                </label>

                <textarea
                  required
                  rows={6}
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  placeholder="Tuliskan isi berita secara lengkap..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              {/* COVER IMAGE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Gambar Sampul Berita
                </label>

                <div className="rounded-xl border border-dashed border-[#cbd6cb] bg-[#f9faf7] p-5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />

                  <div className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#edf2ed] text-2xl text-[#153f32]">
                      <Images size={23} />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-[#153f32]">
                      Unggah Gambar Sampul
                    </p>

                    <p className="mt-1 text-xs text-[#6b756f]">
                      Format gambar bebas, maksimal 5 MB.
                    </p>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#153f32] px-5 py-2 text-sm font-semibold !text-white transition hover:bg-[#102f26]"
                    >
                      Pilih Gambar
                    </button>
                  </div>
                </div>

                {imageError && (
                  <p className="mt-2 text-xs font-medium text-red-600">
                    {imageError}
                  </p>
                )}

                {coverImage && (
                  <div className="relative mt-4 overflow-hidden rounded-xl border border-[#e5e8e2]">
                    <img
                      src={coverImage}
                      alt="Preview gambar sampul berita"
                      className="aspect-video max-h-64 w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute right-3 top-3 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold !text-white shadow-sm transition hover:bg-red-700"
                    >
                      Hapus Gambar
                    </button>
                  </div>
                )}
              </div>

              {/* MODAL ACTIONS */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#e5e8e2] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSaving}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#e5e8e2] px-5 py-3 text-sm font-semibold !text-[#59665e] transition hover:bg-[#f7f7f2] disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving
                    ? "Menyimpan..."
                    : editingId !== null
                      ? "Simpan Perubahan"
                      : "Tambah Berita"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
