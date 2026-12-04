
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
    title: "Kegiatan Sosial Masyarakat",
    category: "Sosial dan Kemasyarakatan",
    description: "Dokumentasi kegiatan sosial bersama masyarakat.",
    image: "",
    status: "Dipublikasikan",
  },
  {
    id: 2,
    title: "Aksi Relawan Kemanusiaan",
    category: "Relawan dan Tanggap Bencana",
    description: "Dokumentasi aktivitas relawan yayasan.",
    image: "",
    status: "Dipublikasikan",
  },
  {
    id: 3,
    title: "Pelatihan Keterampilan",
    category: "Pendidikan dan Pelatihan Kerja",
    description: "Dokumentasi kegiatan pendidikan dan pelatihan.",
    image: "",
    status: "Draft",
  },
  {
    id: 4,
    title: "Pendampingan UMKM",
    category: "Pemberdayaan dan Pendampingan UMKM",
    description: "Dokumentasi pendampingan pelaku usaha.",
    image: "",
    status: "Draft",
  },
];

const categories = [
  "Sosial dan Kemasyarakatan",
  "Relawan dan Tanggap Bencana",
  "Pendidikan dan Pelatihan Kerja",
  "Pemberdayaan dan Pendampingan UMKM",
  "Kegiatan Yayasan Lainnya",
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

const emptyForm = {
  title: "",
  category: categories[0],
  description: "",
};

const inputClass =
  "w-full rounded-xl border border-[#e5e8e2] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#9ca59e] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10";

export default function AdminGalleryPage() {
  const [gallery, setGallery] = useState(initialGallery);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [image, setImage] = useState("");
  const [imageError, setImageError] = useState("");
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("Semua Kategori");
  const fileInputRef = useRef<HTMLInputElement>(null);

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

    if (image.startsWith("blob:")) {
      URL.revokeObjectURL(image);
    }

    setImage(URL.createObjectURL(file));
    setImageError("");
    e.target.value = "";
  };

  const removeImage = () => {
    if (image.startsWith("blob:")) {
      URL.revokeObjectURL(image);
    }

    setImage("");
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData(emptyForm);
    setImage("");
    setImageError("");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.title.trim()) return;

    if (!image) {
      setImageError("Silakan pilih foto terlebih dahulu.");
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

    closeModal();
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
                const active = item.href === "/admin/galeri";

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
                  Kelola Galeri
                </h1>

                <p className="mt-2 text-sm leading-6 text-[#6b756f]">
                  Kelola foto dan dokumentasi aktivitas yayasan.
                </p>
              </div>

              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white shadow-sm transition hover:bg-[#102f26] focus:outline-none focus:ring-4 focus:ring-[#153f32]/15"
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

                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${stat.style}`}>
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
                <option value="Semua Kategori">Semua Kategori</option>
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
                {filteredGallery.length > 0 ? (
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {filteredGallery.map((item) => (
                      <article
                        key={item.id}
                        className="group overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white transition hover:-translate-y-1 hover:shadow-md"
                      >
                        {/* IMAGE */}
                        <div className="relative aspect-[4/3] overflow-hidden bg-[#edf2ed]">
                          {item.image ? (
                            <img
                              src={item.image}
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

                        {/* DETAILS */}
                        <div className="p-4">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#b18d42]">
                            {item.category}
                          </p>

                          <h3 className="mt-2 min-h-12 text-sm font-bold leading-6 text-[#153f32]">
                            {item.title}
                          </h3>

                          <p className="mt-2 min-h-10 text-xs leading-5 text-[#6b756f]">
                            {item.description || "Belum ada deskripsi foto."}
                          </p>

                          {/* ACTIONS */}
                          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#edf0eb] pt-4">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#edf2ed] px-3 py-2 text-xs font-semibold !text-[#153f32] transition hover:bg-[#dfe9df]"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold !text-red-600 transition hover:bg-red-100"
                            >
                              Hapus
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleStatus(item.id)}
                              className="col-span-2 inline-flex min-h-10 items-center justify-center rounded-lg border border-[#dce4dc] bg-white px-3 py-2 text-xs font-semibold !text-[#526157] transition hover:border-[#153f32] hover:bg-[#f2f5f0] hover:!text-[#153f32]"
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
                      Foto Tidak Ditemukan
                    </h3>

                    <p className="mt-1 text-sm text-[#6b756f]">
                      Coba gunakan kata kunci atau kategori lainnya.
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setFilterCategory("Semua Kategori");
                      }}
                      className="mt-4 text-sm font-semibold !text-[#153f32] underline underline-offset-4"
                    >
                      Reset Pencarian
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
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* MODAL HEADER */}
            <div className="flex items-start justify-between border-b border-[#e5e8e2] px-6 py-5 sm:px-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#b18d42]">
                  Manajemen Galeri
                </p>

                <h2 className="mt-2 text-xl font-bold text-[#153f32]">
                  {editingId !== null ? "Edit Foto Galeri" : "Tambah Foto Galeri"}
                </h2>

                <p className="mt-1 text-sm text-[#6b756f]">
                  Lengkapi informasi dokumentasi yayasan.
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

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Judul Foto
                </label>

                <input
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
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
                      Pilih gambar dari perangkat.
                    </p>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#153f32] px-5 py-2 text-sm font-semibold !text-white transition hover:bg-[#102f26]"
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
                      className="absolute right-3 top-3 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold !text-white shadow-sm transition hover:bg-red-700"
                    >
                      Hapus Foto
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-3 right-3 rounded-lg bg-white px-4 py-2 text-xs font-semibold !text-[#153f32] shadow-sm transition hover:bg-[#f2f4f0]"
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
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#e5e8e2] px-5 py-3 text-sm font-semibold !text-[#59665e] transition hover:bg-[#f7f7f2]"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102f26]"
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
