
"use client";

import { useEffect, useRef, useState } from "react";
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
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type GalleryItem = {
  id: string;
  title: string;
  category: string;
  description: string | null;
  image_url: string;
  status: "Dipublikasikan" | "Draft";
  created_at?: string;
};

type SupabaseError = {
  message?: string;
  details?: string;
  hint?: string;
  code?: string;
};

const supabase = createClient();
const BUCKET_NAME = "content-images";

const categories = [
  "Sosial dan Kemasyarakatan",
  "Relawan dan Tanggap Bencana",
  "Pendidikan dan Pelatihan Kerja",
  "Pemberdayaan dan Pendampingan UMKM",
  "Kegiatan Yayasan Lainnya",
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

const emptyForm = {
  title: "",
  category: categories[0],
  description: "",
};

const inputClass =
  "w-full rounded-xl border border-[#e5e8e2] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#9ca59e] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (error && typeof error === "object") {
    const supabaseError = error as SupabaseError;

    const messages = [
      supabaseError.message,
      supabaseError.details,
      supabaseError.hint,
      supabaseError.code
        ? `Kode: ${supabaseError.code}`
        : "",
    ].filter(Boolean);

    if (messages.length > 0) {
      return messages.join(" | ");
    }
  }

  return "Terjadi kesalahan yang tidak diketahui.";
}

function getStoragePath(imageUrl: string) {
  const marker = `/storage/v1/object/public/${BUCKET_NAME}/`;
  const index = imageUrl.indexOf(marker);

  if (index === -1) return null;

  try {
    return decodeURIComponent(
      imageUrl.substring(index + marker.length)
    );
  } catch {
    return imageUrl.substring(index + marker.length);
  }
}

export default function AdminGalleryPage() {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState("");

  // Identitas administrator
  const [adminName, setAdminName] = useState("Administrator");
  const [adminRole, setAdminRole] = useState("Admin Yayasan");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [image, setImage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState("");

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] =
    useState("Semua Kategori");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mengambil data galeri
  const fetchGallery = async () => {
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from("galleries")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error(
          "Gagal mengambil data galeri:",
          getErrorMessage(error),
          error
        );

        setNotification(
          `Gagal mengambil data galeri: ${getErrorMessage(error)}`
        );

        return;
      }

      setGallery((data ?? []) as GalleryItem[]);
    } catch (error) {
      console.error(
        "Kesalahan saat mengambil galeri:",
        getErrorMessage(error),
        error
      );

      setNotification(
        `Gagal mengambil galeri: ${getErrorMessage(error)}`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  // Mengambil identitas administrator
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

  // Menghilangkan notifikasi otomatis
  useEffect(() => {
    if (!notification) return;

    const timeout = window.setTimeout(() => {
      setNotification("");
    }, 6000);

    return () => window.clearTimeout(timeout);
  }, [notification]);

  const publishedCount = gallery.filter(
    (item) => item.status === "Dipublikasikan"
  ).length;

  const filteredGallery = gallery.filter((item) => {
    const matchesSearch = item.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      filterCategory === "Semua Kategori" ||
      item.category === filterCategory;

    return matchesSearch && matchesCategory;
  });

  // Membersihkan form
  const resetForm = () => {
    if (image.startsWith("blob:")) {
      URL.revokeObjectURL(image);
    }

    setEditingId(null);
    setFormData(emptyForm);
    setImage("");
    setSelectedFile(null);
    setImageError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (item: GalleryItem) => {
    resetForm();

    setEditingId(item.id);

    setFormData({
      title: item.title,
      category: item.category,
      description: item.description || "",
    });

    setImage(item.image_url);
    setIsModalOpen(true);
  };

  // Memilih gambar
  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("File yang dipilih harus berupa gambar.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("Ukuran gambar maksimal 5 MB.");
      e.target.value = "";
      return;
    }

    if (image.startsWith("blob:")) {
      URL.revokeObjectURL(image);
    }

    setSelectedFile(file);
    setImage(URL.createObjectURL(file));
    setImageError("");

    e.target.value = "";
  };

  const removeImage = () => {
    if (image.startsWith("blob:")) {
      URL.revokeObjectURL(image);
    }

    setImage("");
    setSelectedFile(null);
    setImageError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const closeModal = () => {
    resetForm();
    setIsModalOpen(false);
  };

  // Upload gambar ke Supabase Storage
  const uploadImage = async (
    file: File,
    userId: string
  ): Promise<string> => {
    const safeFileName = file.name
      .replace(/[^a-zA-Z0-9.-]/g, "-")
      .toLowerCase();

    const filePath =
      `galeri/${userId}/${crypto.randomUUID()}-${safeFileName}`;

    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) {
      console.error(
        "Upload gambar gagal:",
        getErrorMessage(error),
        error
      );

      throw new Error(
        `Gagal mengunggah foto: ${getErrorMessage(error)}`
      );
    }

    if (!data?.path) {
      throw new Error(
        "Upload selesai tetapi lokasi file tidak ditemukan."
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(data.path);

    if (!publicUrlData?.publicUrl) {
      throw new Error(
        "URL publik gambar tidak berhasil dibuat."
      );
    }

    return publicUrlData.publicUrl;
  };

  // Menghapus file dari Storage
  const removeStorageFile = async (imageUrl: string) => {
    const path = getStoragePath(imageUrl);

    if (!path) return;

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([path]);

    if (error) {
      console.error(
        "Gagal menghapus file Storage:",
        getErrorMessage(error),
        error
      );
    }
  };

  // Menyimpan data galeri
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (saving) return;

    if (!formData.title.trim()) {
      setNotification("Judul foto wajib diisi.");
      return;
    }

    if (!image) {
      setImageError("Silakan pilih foto terlebih dahulu.");
      return;
    }

    setSaving(true);

    let uploadedImageUrl: string | null = null;

    try {
      // Memastikan sesi login tersedia
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw new Error(
          `Gagal memeriksa sesi login: ${getErrorMessage(userError)}`
        );
      }

      if (!user) {
        throw new Error(
          "Sesi login tidak ditemukan. Silakan login kembali."
        );
      }

      let imageUrl = image;

      // Upload foto baru
      if (selectedFile) {
        imageUrl = await uploadImage(selectedFile, user.id);
        uploadedImageUrl = imageUrl;
      }

      // MODE EDIT
      if (editingId) {
        const currentItem = gallery.find(
          (item) => item.id === editingId
        );

        const { error } = await supabase
          .from("galleries")
          .update({
            title: formData.title.trim(),
            category: formData.category,
            description: formData.description.trim() || null,
            image_url: imageUrl,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingId);

        if (error) {
          throw new Error(
            `Gagal memperbarui database: ${getErrorMessage(error)}`
          );
        }

        // Hapus foto lama setelah database berhasil diperbarui
        if (
          selectedFile &&
          currentItem?.image_url &&
          currentItem.image_url !== imageUrl
        ) {
          await removeStorageFile(currentItem.image_url);
        }

        setNotification("Foto galeri berhasil diperbarui.");
      } else {
        // MODE TAMBAH
        const { error } = await supabase
          .from("galleries")
          .insert({
            title: formData.title.trim(),
            category: formData.category,
            description: formData.description.trim() || null,
            image_url: imageUrl,
            status: "Draft",
            created_by: user.id,
          });

        if (error) {
          throw new Error(
            `Gagal menyimpan ke database: ${getErrorMessage(error)}`
          );
        }

        setNotification(
          "Foto berhasil ditambahkan sebagai Draft."
        );
      }

      // Tutup modal dan muat ulang data
      closeModal();
      await fetchGallery();
    } catch (error) {
      const message = getErrorMessage(error);

      console.error(
        "Gagal menyimpan galeri:",
        message,
        error
      );

      // Hapus file baru jika proses database gagal
      if (uploadedImageUrl) {
        await removeStorageFile(uploadedImageUrl);
      }

      setNotification(`Gagal menyimpan galeri: ${message}`);
    } finally {
      setSaving(false);
    }
  };

  // Mengubah status publikasi
  const toggleStatus = async (item: GalleryItem) => {
    const newStatus =
      item.status === "Dipublikasikan"
        ? "Draft"
        : "Dipublikasikan";

    const { error } = await supabase
      .from("galleries")
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    if (error) {
      console.error(
        "Gagal mengubah status:",
        getErrorMessage(error),
        error
      );

      setNotification(
        `Gagal mengubah status: ${getErrorMessage(error)}`
      );

      return;
    }

    setNotification(
      newStatus === "Dipublikasikan"
        ? "Foto berhasil dipublikasikan."
        : "Foto berhasil dijadikan Draft."
    );

    await fetchGallery();
  };

  // Menghapus data galeri dan file gambar
  const handleDelete = async (item: GalleryItem) => {
    const confirmed = window.confirm(
      "Yakin ingin menghapus foto ini dari galeri?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("galleries")
      .delete()
      .eq("id", item.id);

    if (error) {
      console.error(
        "Gagal menghapus data:",
        getErrorMessage(error),
        error
      );

      setNotification(
        `Gagal menghapus foto: ${getErrorMessage(error)}`
      );

      return;
    }

    await removeStorageFile(item.image_url);

    setNotification("Foto galeri berhasil dihapus.");
    await fetchGallery();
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
                  Kelola Galeri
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

          {/* NOTIFICATION */}
          {notification && (
            <div className="break-words rounded-xl border border-[#dce4dc] bg-white px-5 py-4 text-sm font-medium text-[#153f32] shadow-sm">
              {notification}
            </div>
          )}

          {/* PAGE HEADER */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#e5e8e2] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                Dokumentasi Yayasan
              </p>

              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#153f32] sm:text-3xl">
                Galeri Kegiatan
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#6b756f]">
                Kelola foto dan dokumentasi aktivitas yayasan.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#102f26]"
            >
              <span className="text-lg leading-none">+</span>
              Tambah Foto
            </button>
          </div>

          {/* STATISTICS */}
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                label: "Total Foto",
                value: gallery.length,
                note: "Seluruh dokumentasi galeri",
                icon: "▧",
                style: "bg-[#edf2ed] text-[#153f32]",
              },
              {
                label: "Dipublikasikan",
                value: publishedCount,
                note: "Tampil di website",
                icon: "✓",
                style: "bg-green-50 text-green-700",
              },
              {
                label: "Draft",
                value: gallery.length - publishedCount,
                note: "Belum dipublikasikan",
                icon: "◷",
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
                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${stat.style}`}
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

          {/* FILTERS */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm sm:flex-row">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari foto berdasarkan judul..."
              className={`${inputClass} flex-1`}
            />

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className={`${inputClass} sm:max-w-[270px]`}
            >
              <option value="Semua Kategori">
                Semua Kategori
              </option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* GALLERY GRID */}
          <div className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm">
            <div className="border-b border-[#e5e8e2] px-6 py-5 sm:px-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#153f32]">
                    Dokumentasi Galeri
                  </h2>

                  <p className="mt-1 text-sm text-[#6b756f]">
                    Foto kegiatan dan aktivitas yayasan.
                  </p>
                </div>

                <span className="rounded-full bg-[#edf2ed] px-3 py-1.5 text-xs font-semibold text-[#153f32]">
                  {filteredGallery.length} foto
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              {loading ? (
                <div className="px-4 py-16 text-center text-sm text-[#6b756f]">
                  Memuat data galeri...
                </div>
              ) : filteredGallery.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredGallery.map((item) => (
                    <article
                      key={item.id}
                      className="group overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#edf2ed]">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full flex-col items-center justify-center text-[#8a948d]">
                            <span className="text-4xl">▧</span>
                            <span className="mt-2 text-xs">
                              Foto belum tersedia
                            </span>
                          </div>
                        )}

                        <span
                          className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                            item.status === "Dipublikasikan"
                              ? "bg-green-100 text-green-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <div className="p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#b18d42]">
                          {item.category}
                        </p>

                        <h3 className="mt-2 min-h-12 text-sm font-bold leading-6 text-[#153f32]">
                          {item.title}
                        </h3>

                        <p className="mt-2 min-h-10 text-xs leading-5 text-[#6b756f]">
                          {item.description ||
                            "Belum ada deskripsi foto."}
                        </p>

                        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#edf0eb] pt-4">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#edf2ed] px-3 py-2 text-xs font-semibold text-[#153f32] transition hover:bg-[#dfe9df]"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                          >
                            Hapus
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleStatus(item)}
                            className="col-span-2 inline-flex min-h-10 items-center justify-center rounded-lg border border-[#dce4dc] bg-white px-3 py-2 text-xs font-semibold text-[#526157] transition hover:border-[#153f32] hover:bg-[#f2f5f0] hover:text-[#153f32]"
                          >
                            {item.status === "Dipublikasikan"
                              ? "Jadikan Draft"
                              : "Publikasikan"}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="px-4 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2ed] text-2xl text-[#153f32]">
                    ▧
                  </div>

                  <h3 className="mt-4 font-semibold text-[#153f32]">
                    {gallery.length === 0
                      ? "Belum Ada Foto Galeri"
                      : "Foto Tidak Ditemukan"}
                  </h3>

                  <p className="mt-1 text-sm text-[#6b756f]">
                    {gallery.length === 0
                      ? "Tambahkan foto dokumentasi pertama yayasan."
                      : "Coba gunakan kata kunci atau kategori lainnya."}
                  </p>

                  {gallery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setFilterCategory("Semua Kategori");
                      }}
                      className="mt-4 text-sm font-semibold text-[#153f32] underline underline-offset-4"
                    >
                      Reset Pencarian
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#102f26]/60 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* MODAL HEADER */}
            <div className="flex items-start justify-between border-b border-[#e5e8e2] px-6 py-5 sm:px-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#b18d42]">
                  Manajemen Galeri
                </p>

                <h2 className="mt-2 text-xl font-bold text-[#153f32]">
                  {editingId
                    ? "Edit Foto Galeri"
                    : "Tambah Foto Galeri"}
                </h2>

                <p className="mt-1 text-sm text-[#6b756f]">
                  Lengkapi informasi dokumentasi yayasan.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2f4f0] text-xl text-[#6b756f] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            {/* FORM */}
            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-6 sm:p-8"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Judul Foto
                </label>

                <input
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      title: e.target.value,
                    })
                  }
                  placeholder="Contoh: Kegiatan Bakti Sosial"
                  className={inputClass}
                />
              </div>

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
                  Deskripsi
                </label>

                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  placeholder="Tuliskan keterangan foto..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              {/* IMAGE UPLOAD */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Foto Galeri
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />

                {!image ? (
                  <div className="rounded-xl border border-dashed border-[#cbd6cb] bg-[#f9faf7] p-6 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#edf2ed] text-2xl text-[#153f32]">
                      ▧
                    </div>

                    <p className="mt-3 text-sm font-semibold text-[#153f32]">
                      Unggah Foto Galeri
                    </p>

                    <p className="mt-1 text-xs text-[#6b756f]">
                      Pilih gambar dari perangkat. Maksimal 5 MB.
                    </p>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#153f32] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#102f26]"
                    >
                      Pilih Foto
                    </button>
                  </div>
                ) : (
                  <div className="relative overflow-hidden rounded-xl border border-[#e5e8e2]">
                    <img
                      src={image}
                      alt="Preview foto galeri"
                      className="aspect-video max-h-64 w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute right-3 top-3 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700"
                    >
                      Hapus Foto
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-3 right-3 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#153f32] shadow-sm transition hover:bg-[#f2f4f0]"
                    >
                      Ganti Foto
                    </button>
                  </div>
                )}

                {imageError && (
                  <p className="mt-2 text-xs font-medium text-red-600">
                    {imageError}
                  </p>
                )}
              </div>

              {/* MODAL ACTIONS */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#e5e8e2] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#e5e8e2] px-5 py-3 text-sm font-semibold text-[#59665e] transition hover:bg-[#f7f7f2] disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Menyimpan..."
                    : editingId
                      ? "Simpan Perubahan"
                      : "Tambah Foto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
