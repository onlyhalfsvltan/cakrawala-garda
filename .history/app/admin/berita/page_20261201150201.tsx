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
  });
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
      item.content.toLowerCase().includes(query);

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
  };  // SIMPAN BERITA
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
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#e5e8e2] bg-white text-[#153f32] transition hover:bg-[#f4f6f3] lg:hidden"
              aria-label="Buka menu"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                Administrator Panel
              </p>
              <h1 className="mt-1 text-xl font-bold text-[#153f32] sm:text-2xl">
                Kelola Berita
              </h1>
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