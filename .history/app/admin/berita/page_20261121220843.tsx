
"use client";

import { useRef, useState } from "react";
import Link from "next/link";

type News = {
  id: number;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  content: string;
  image: string;
  status: "Dipublikasikan" | "Draft";
};

const initialNews: News[] = [
  {
    id: 1,
    title: "Kepedulian Sosial untuk Masyarakat",
    category: "Sosial",
    date: "2026-11-10",
    excerpt: "Kegiatan kepedulian sosial sebagai bentuk kontribusi yayasan.",
    content: "Informasi lengkap mengenai kegiatan sosial yayasan.",
    image: "",
    status: "Dipublikasikan",
  },
  {
    id: 2,
    title: "Membangun Semangat Relawan Kemanusiaan",
    category: "Kemanusiaan",
    date: "2026-11-15",
    excerpt: "Peran relawan dalam membantu masyarakat yang membutuhkan.",
    content: "Informasi lengkap mengenai kegiatan relawan.",
    image: "",
    status: "Draft",
  },
];

const emptyForm = {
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

export default function AdminNewsPage() {
  const [news, setNews] = useState(initialNews);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [coverImage, setCoverImage] = useState("");
  const [imageError, setImageError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const publishedCount = news.filter(
    (item) => item.status === "Dipublikasikan"
  ).length;

  const openAddModal = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setCoverImage("");
    setImageError("");
    setIsModalOpen(true);
  };

  const openEditModal = (item: News) => {
    setEditingId(item.id);
    setFormData({
      title: item.title,
      category: item.category,
      date: item.date,
      excerpt: item.excerpt,
      content: item.content,
    });
    setCoverImage(item.image);
    setImageError("");
    setIsModalOpen(true);
  };

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("File harus berupa gambar.");
      e.target.value = "";
      return;
    }

    if (coverImage.startsWith("blob:")) {
      URL.revokeObjectURL(coverImage);
    }

    setCoverImage(URL.createObjectURL(file));
    setImageError("");
    e.target.value = "";
  };

  const removeImage = () => {
    if (coverImage.startsWith("blob:")) {
      URL.revokeObjectURL(coverImage);
    }

    setCoverImage("");
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData(emptyForm);
    setCoverImage("");
    setImageError("");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.category) return;

    if (editingId !== null) {
      setNews((current) =>
        current.map((item) =>
          item.id === editingId
            ? { ...item, ...formData, image: coverImage }
            : item
        )
      );
    } else {
      setNews((current) => [
        ...current,
        {
          id: Math.max(0, ...current.map((item) => item.id)) + 1,
          ...formData,
          image: coverImage,
          status: "Draft",
        },
      ]);
    }

    closeModal();
  };

  const toggleStatus = (id: number) => {
    setNews((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              status:
                item.status === "Dipublikasikan"
                  ? "Draft"
                  : "Dipublikasikan",
            }
          : item
      )
    );
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Yakin ingin menghapus berita ini?")) {
      setNews((current) => current.filter((item) => item.id !== id));
    }
  };

  const formatDate = (date: string) => {
    if (!date) return "Tanggal belum ditentukan";

    return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-8">

          {/* SIDEBAR */}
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
                const active = item.href === "/admin/berita";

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
                  Manajemen Konten
                </p>

                <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#153f32] sm:text-3xl">
                  Kelola Berita
                </h1>

                <p className="mt-2 text-sm leading-6 text-[#6b756f]">
                  Kelola informasi, artikel, dan berita terbaru yayasan.
                </p>
              </div>

              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white shadow-sm transition hover:bg-[#102f26] focus:outline-none focus:ring-4 focus:ring-[#153f32]/15"
              >
                <span className="text-lg leading-none">+</span>
                Tambah Berita
              </button>
            </div>

            {/* STATISTICS */}
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  label: "Total Berita",
                  value: news.length,
                  note: "Seluruh artikel berita",
                  icon: "▤",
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
                  value: news.length - publishedCount,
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

            {/* NEWS LIST */}
            <div className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm">
              <div className="border-b border-[#e5e8e2] px-6 py-5 sm:px-7">
                <h2 className="text-base font-bold text-[#153f32]">
                  Daftar Berita Yayasan
                </h2>

                <p className="mt-1 text-sm text-[#6b756f]">
                  Informasi berita yang dikelola untuk website yayasan.
                </p>
              </div>

              <div className="divide-y divide-[#edf0eb]">
                {news.map((item, index) => (
                  <article
                    key={item.id}
                    className="p-5 transition hover:bg-[#fcfcfa] sm:p-6"
                  >
                    <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">

                      {/* NEWS INFORMATION */}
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
                            {formatDate(item.date)}
                          </p>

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
                              {item.image ? "Sampul tersedia" : "Belum ada sampul"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* COVER PREVIEW */}
                      {item.image && (
                        <div className="w-full shrink-0 overflow-hidden rounded-xl border border-[#e5e8e2] sm:max-w-[150px] xl:w-[150px]">
                          <img
                            src={item.image}
                            alt={`Sampul ${item.title}`}
                            className="aspect-video w-full object-cover"
                          />
                        </div>
                      )}

                      {/* ACTION BUTTONS */}
                      <div className="flex w-full flex-wrap gap-2 border-t border-[#edf0eb] pt-4 xl:w-auto xl:shrink-0 xl:justify-end xl:border-0 xl:pt-0">
                        <button
                          type="button"
                          onClick={() => toggleStatus(item.id)}
                          className="inline-flex min-h-10 flex-1 items-center justify-center whitespace-nowrap rounded-lg border border-[#dce4dc] bg-white px-3 py-2 text-xs font-semibold !text-[#526157] transition hover:border-[#153f32] hover:bg-[#f2f5f0] hover:!text-[#153f32] sm:flex-none sm:px-4"
                        >
                          {item.status === "Dipublikasikan"
                            ? "Jadikan Draft"
                            : "Publikasikan"}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold !text-[#153f32] transition hover:bg-[#dfe9df] sm:flex-none"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg bg-red-50 px-4 py-2 text-xs font-semibold !text-red-600 transition hover:bg-red-100 sm:flex-none"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </article>
                ))}

                {news.length === 0 && (
                  <div className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2ed] text-2xl text-[#153f32]">
                      ▤
                    </div>

                    <h3 className="mt-4 font-semibold text-[#153f32]">
                      Belum Ada Berita
                    </h3>

                    <p className="mt-1 text-sm text-[#6b756f]">
                      Silakan tambahkan berita terbaru yayasan.
                    </p>

                    <button
                      type="button"
                      onClick={openAddModal}
                      className="mt-5 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#153f32] px-5 py-2 text-sm font-semibold !text-white hover:bg-[#102f26]"
                    >
                      Tambah Berita
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#102f26]/60 p-4 backdrop-blur-sm">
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
                      setFormData({ ...formData, category: e.target.value })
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
                    Tanggal Publikasi
                  </label>

                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Ringkasan Berita
                </label>

                <textarea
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
                      ▧
                    </div>

                    <p className="mt-3 text-sm font-semibold text-[#153f32]">
                      Unggah Gambar Sampul
                    </p>

                    <p className="mt-1 text-xs text-[#6b756f]">
                      Pilih gambar dari perangkat untuk sampul berita.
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
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#e5e8e2] px-5 py-3 text-sm font-semibold !text-[#59665e] transition hover:bg-[#f7f7f2]"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102f26]"
                >
                  {editingId !== null ? "Simpan Perubahan" : "Tambah Berita"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
