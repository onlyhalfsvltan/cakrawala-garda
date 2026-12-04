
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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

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

    setIsModalOpen(false);
    setEditingId(null);
    setFormData(emptyForm);
    setCoverImage("");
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

  const inputClass =
    "w-full rounded-lg border border-[#e5e8e2] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#153f32]";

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
              <Link href="/admin/berita" className="block rounded-lg bg-[#153f32] px-4 py-3 font-semibold text-white">
                Kelola Berita
              </Link>
              <Link href="/admin/galeri" className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2]">
                Kelola Galeri
              </Link>
              <Link href="/admin/anggota" className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2]">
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
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-[#b18d42]">
                  Manajemen Konten
                </p>
                <h1 className="mt-2 text-3xl font-bold text-[#153f32]">
                  Kelola Berita
                </h1>
                <p className="mt-2 text-sm leading-7 text-[#6b756f]">
                  Kelola artikel, informasi, dan publikasi yayasan.
                </p>
              </div>

              <button
                onClick={openAddModal}
                className="rounded-lg bg-[#153f32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#102f26]"
              >
                + Tambah Berita
              </button>
            </div>

            {/* STATISTICS */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5">
                <p className="text-sm text-[#6b756f]">Total Berita</p>
                <p className="mt-3 text-3xl font-bold text-[#153f32]">
                  {news.length}
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5">
                <p className="text-sm text-[#6b756f]">Dipublikasikan</p>
                <p className="mt-3 text-3xl font-bold text-[#153f32]">
                  {publishedCount}
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5">
                <p className="text-sm text-[#6b756f]">Draft</p>
                <p className="mt-3 text-3xl font-bold text-[#153f32]">
                  {news.length - publishedCount}
                </p>
              </div>
            </div>

            {/* NEWS LIST */}
            <div className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white">
              <div className="border-b border-[#e5e8e2] p-6">
                <h2 className="font-bold text-[#153f32]">
                  Daftar Berita
                </h2>
                <p className="mt-1 text-sm text-[#6b756f]">
                  Artikel dan informasi yang dikelola yayasan.
                </p>
              </div>

              <div className="divide-y divide-[#e5e8e2]">
                {news.map((item) => (
                  <div key={item.id} className="flex flex-col gap-5 p-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 gap-4">
                      <div className="h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-[#edf2ed]">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-3xl">
                            📰
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-bold text-[#153f32]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs font-semibold text-[#b18d42]">
                          {item.category}
                        </p>
                        <p className="mt-2 text-xs text-[#6b756f]">
                          {item.date || "Tanggal belum ditentukan"}
                        </p>
                        <p className="mt-2 line-clamp-2 max-w-xl text-sm leading-6 text-[#6b756f]">
                          {item.excerpt}
                        </p>
                        <span className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${item.status === "Dipublikasikan" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                          {item.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        onClick={() => toggleStatus(item.id)}
                        className="rounded-lg border border-[#e5e8e2] px-3 py-2 text-xs font-semibold text-[#6b756f] hover:bg-[#f7f7f2]"
                      >
                        {item.status === "Dipublikasikan" ? "Jadikan Draft" : "Publikasikan"}
                      </button>
                      <button
                        onClick={() => openEditModal(item)}
                        className="rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold text-[#153f32] hover:bg-[#dfe9df]"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="rounded-lg bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}

                {news.length === 0 && (
                  <div className="p-10 text-center text-sm text-[#6b756f]">
                    Belum ada berita yang ditambahkan.
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#153f32]">
                  {editingId !== null ? "Edit Berita" : "Tambah Berita"}
                </h2>
                <p className="mt-1 text-sm text-[#6b756f]">
                  Lengkapi informasi berita yang akan dikelola.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-2xl text-[#6b756f] hover:text-red-600"
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Judul Berita
                </label>
                <input
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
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
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Ringkasan Berita
                </label>
                <textarea
                  required
                  rows={2}
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  placeholder="Ringkasan singkat untuk kartu berita..."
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
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Tuliskan isi berita secara lengkap..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              {/* COVER IMAGE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Gambar Sampul
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-xl border-2 border-dashed border-[#cbd5ca] bg-[#f7f7f2] px-5 py-7 text-center hover:border-[#153f32]"
                >
                  <span className="text-2xl">🖼️</span>
                  <span className="mt-2 block text-sm font-semibold text-[#153f32]">
                    Pilih Gambar Sampul
                  </span>
                  <span className="mt-1 block text-xs text-[#6b756f]">
                    Pilih satu gambar untuk berita ini
                  </span>
                </button>

                {imageError && (
                  <p className="mt-2 text-xs text-red-600">{imageError}</p>
                )}

                {coverImage && (
                  <div className="relative mt-4 max-w-xs">
                    <img
                      src={coverImage}
                      alt="Preview sampul berita"
                      className="aspect-video w-full rounded-xl object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (coverImage.startsWith("blob:")) {
                          URL.revokeObjectURL(coverImage);
                        }
                        setCoverImage("");
                      }}
                      className="absolute right-2 top-2 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Hapus gambar
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-[#e5e8e2] pt-5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-[#e5e8e2] px-5 py-3 text-sm font-semibold text-[#6b756f] hover:bg-[#f7f7f2]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#153f32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#102f26]"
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
