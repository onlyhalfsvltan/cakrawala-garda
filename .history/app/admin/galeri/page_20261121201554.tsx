
"use client";

import { useRef, useState } from "react";
import Link from "next/link";

type GalleryItem = {
  id: number;
  title: string;
  category: string;
  description: string;
  image: string;
  status: "Dipublikasikan" | "Draft";
};

const initialGallery: GalleryItem[] = [
  {
    id: 1,
    title: "Dokumentasi Kegiatan Sosial",
    category: "Sosial",
    description: "Dokumentasi kegiatan sosial yayasan.",
    image: "",
    status: "Dipublikasikan",
  },
  {
    id: 2,
    title: "Aksi Relawan Kemanusiaan",
    category: "Kemanusiaan",
    description: "Dokumentasi aksi relawan dan kemanusiaan.",
    image: "",
    status: "Dipublikasikan",
  },
  {
    id: 3,
    title: "Kegiatan Pendidikan",
    category: "Pendidikan",
    description: "Dokumentasi kegiatan pendidikan dan pelatihan.",
    image: "",
    status: "Draft",
  },
];

const categories = [
  "Sosial",
  "Kemanusiaan",
  "Pendidikan",
  "Pemberdayaan UMKM",
  "Kegiatan Yayasan",
];

const emptyForm = {
  title: "",
  category: "Sosial",
  description: "",
};

export default function AdminGalleryPage() {
  const [gallery, setGallery] = useState(initialGallery);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [image, setImage] = useState("");
  const [imageError, setImageError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const publishedCount = gallery.filter(
    (item) => item.status === "Dipublikasikan"
  ).length;

  const openAddModal = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setImage("");
    setImageError("");
    setIsModalOpen(true);
  };

  const openEditModal = (item: GalleryItem) => {
    setEditingId(item.id);
    setFormData({
      title: item.title,
      category: item.category,
      description: item.description,
    });
    setImage(item.image);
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

    if (image.startsWith("blob:")) {
      URL.revokeObjectURL(image);
    }

    setImage(URL.createObjectURL(file));
    setImageError("");
    e.target.value = "";
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!image) {
      setImageError("Silakan pilih gambar terlebih dahulu.");
      return;
    }

    if (editingId !== null) {
      setGallery((current) =>
        current.map((item) =>
          item.id === editingId
            ? { ...item, ...formData, image }
            : item
        )
      );
    } else {
      setGallery((current) => [
        ...current,
        {
          id: Math.max(0, ...current.map((item) => item.id)) + 1,
          ...formData,
          image,
          status: "Draft",
        },
      ]);
    }

    setIsModalOpen(false);
    setEditingId(null);
    setFormData(emptyForm);
    setImage("");
  };

  const toggleStatus = (id: number) => {
    setGallery((current) =>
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
    if (window.confirm("Yakin ingin menghapus foto ini dari galeri?")) {
      setGallery((current) =>
        current.filter((item) => item.id !== id)
      );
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
              <Link href="/admin/berita" className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2]">
                Kelola Berita
              </Link>
              <Link href="/admin/galeri" className="block rounded-lg bg-[#153f32] px-4 py-3 font-semibold text-white">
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
                  Kelola Galeri
                </h1>
                <p className="mt-2 text-sm leading-7 text-[#6b756f]">
                  Kelola foto dokumentasi dan arsip visual yayasan.
                </p>
              </div>

              <button
                onClick={openAddModal}
                className="rounded-lg bg-[#153f32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#102f26]"
              >
                + Tambah Foto
              </button>
            </div>

            {/* STATISTICS */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5">
                <p className="text-sm text-[#6b756f]">Total Foto</p>
                <p className="mt-3 text-3xl font-bold text-[#153f32]">
                  {gallery.length}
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
                  {gallery.length - publishedCount}
                </p>
              </div>
            </div>

            {/* GALLERY GRID */}
            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-6">
              <div className="mb-6">
                <h2 className="font-bold text-[#153f32]">
                  Dokumentasi Galeri
                </h2>
                <p className="mt-1 text-sm text-[#6b756f]">
                  Daftar foto yang dikelola oleh administrator.
                </p>
              </div>

              {gallery.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {gallery.map((item) => (
                    <article
                      key={item.id}
                      className="overflow-hidden rounded-xl border border-[#e5e8e2] bg-white"
                    >
                      <div className="relative aspect-[4/3] bg-[#edf2ed]">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-4xl">
                            📷
                          </div>
                        )}

                        <span
                          className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                            item.status === "Dipublikasikan"
                              ? "bg-green-50 text-green-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <div className="p-4">
                        <p className="text-xs font-semibold text-[#b18d42]">
                          {item.category}
                        </p>
                        <h3 className="mt-2 font-bold text-[#153f32]">
                          {item.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#6b756f]">
                          {item.description}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#e5e8e2] pt-4">
                          <button
                            onClick={() => openEditModal(item)}
                            className="flex-1 rounded-lg bg-[#edf2ed] px-3 py-2 text-xs font-semibold text-[#153f32] hover:bg-[#dfe9df]"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => toggleStatus(item.id)}
                            className="flex-1 rounded-lg border border-[#e5e8e2] px-3 py-2 text-xs font-semibold text-[#6b756f] hover:bg-[#f7f7f2]"
                          >
                            {item.status === "Dipublikasikan" ? "Jadikan Draft" : "Publikasikan"}
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="w-full rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                          >
                            Hapus Foto
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#cbd5ca] py-16 text-center">
                  <p className="text-4xl">🖼️</p>
                  <p className="mt-3 font-semibold text-[#153f32]">
                    Belum Ada Foto
                  </p>
                  <p className="mt-1 text-sm text-[#6b756f]">
                    Silakan tambahkan dokumentasi foto yayasan.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#153f32]">
                  {editingId !== null ? "Edit Foto Galeri" : "Tambah Foto Galeri"}
                </h2>
                <p className="mt-1 text-sm text-[#6b756f]">
                  Lengkapi informasi dokumentasi foto.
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
                  Judul Foto
                </label>
                <input
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
                  Keterangan
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tambahkan keterangan foto..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              {/* IMAGE UPLOAD */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  File Foto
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
                  <span className="text-2xl">📷</span>
                  <span className="mt-2 block text-sm font-semibold text-[#153f32]">
                    Pilih Foto
                  </span>
                  <span className="mt-1 block text-xs text-[#6b756f]">
                    Pilih gambar dari perangkat
                  </span>
                </button>

                {imageError && (
                  <p className="mt-2 text-xs text-red-600">{imageError}</p>
                )}

                {image && (
                  <div className="relative mt-4">
                    <img
                      src={image}
                      alt="Preview foto galeri"
                      className="aspect-video w-full rounded-xl object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (image.startsWith("blob:")) {
                          URL.revokeObjectURL(image);
                        }
                        setImage("");
                      }}
                      className="absolute right-2 top-2 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Hapus Gambar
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
                  {editingId !== null ? "Simpan Perubahan" : "Tambah Foto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
