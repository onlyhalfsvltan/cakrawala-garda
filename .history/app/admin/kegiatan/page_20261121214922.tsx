
"use client";

import { useRef, useState } from "react";
import Link from "next/link";

type Activity = {
  id: number;
  title: string;
  category: string;
  date: string;
  location: string;
  description: string;
  status: "Dipublikasikan" | "Draft";
  photos: string[];
};

const initialActivities: Activity[] = [
  {
    id: 1,
    title: "Kegiatan Sosial Masyarakat",
    category: "Sosial dan Kemasyarakatan",
    date: "2026-10-12",
    location: "Indonesia",
    description:
      "Kegiatan sosial sebagai bentuk kepedulian dan kontribusi yayasan kepada masyarakat.",
    status: "Dipublikasikan",
    photos: [],
  },
  {
    id: 2,
    title: "Aksi Relawan Kemanusiaan",
    category: "Relawan dan Tanggap Bencana",
    date: "2026-10-15",
    location: "Indonesia",
    description:
      "Aksi relawan dan kegiatan kemanusiaan untuk membantu masyarakat yang membutuhkan.",
    status: "Dipublikasikan",
    photos: [],
  },
  {
    id: 3,
    title: "Pelatihan Keterampilan",
    category: "Pendidikan dan Pelatihan Kerja",
    date: "2026-10-20",
    location: "Indonesia",
    description:
      "Program peningkatan keterampilan dan kapasitas sumber daya manusia.",
    status: "Draft",
    photos: [],
  },
  {
    id: 4,
    title: "Pendampingan Pelaku UMKM",
    category: "Pemberdayaan dan Pendampingan UMKM",
    date: "2026-10-25",
    location: "Indonesia",
    description:
      "Pendampingan untuk membantu pengembangan usaha mikro, kecil, dan menengah.",
    status: "Draft",
    photos: [],
  },
];

const emptyForm = {
  title: "",
  category: "Sosial dan Kemasyarakatan",
  date: "",
  location: "",
  description: "",
};

const categories = [
  "Sosial dan Kemasyarakatan",
  "Relawan dan Tanggap Bencana",
  "Pendidikan dan Pelatihan Kerja",
  "Pemberdayaan dan Pendampingan UMKM",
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

export default function AdminActivitiesPage() {
  const [activities, setActivities] = useState(initialActivities);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const publishedCount = activities.filter(
    (activity) => activity.status === "Dipublikasikan"
  ).length;

  const openAddModal = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setPhotos([]);
    setPhotoError("");
    setIsModalOpen(true);
  };

  const openEditModal = (activity: Activity) => {
    setEditingId(activity.id);
    setFormData({
      title: activity.title,
      category: activity.category,
      date: activity.date,
      location: activity.location,
      description: activity.description,
    });
    setPhotos(activity.photos);
    setPhotoError("");
    setIsModalOpen(true);
  };

  const handlePhotoChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    const remaining = 4 - photos.length;

    if (files.length > remaining) {
      setPhotoError(
        `Maksimal 4 foto. Kamu masih bisa menambahkan ${remaining} foto.`
      );
      e.target.value = "";
      return;
    }

    const validFiles = files.filter((file) =>
      file.type.startsWith("image/")
    );

    if (validFiles.length !== files.length) {
      setPhotoError("File yang dipilih harus berupa gambar.");
      e.target.value = "";
      return;
    }

    const newPhotos = validFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setPhotos((current) => [...current, ...newPhotos]);
    setPhotoError("");
    e.target.value = "";
  };

  const removePhoto = (index: number) => {
    setPhotos((current) => {
      const photoToRemove = current[index];

      if (photoToRemove?.startsWith("blob:")) {
        URL.revokeObjectURL(photoToRemove);
      }

      return current.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.category) return;

    if (editingId !== null) {
      setActivities((current) =>
        current.map((activity) =>
          activity.id === editingId
            ? { ...activity, ...formData, photos }
            : activity
        )
      );
    } else {
      setActivities((current) => [
        ...current,
        {
          id: Math.max(0, ...current.map((item) => item.id)) + 1,
          ...formData,
          photos,
          status: "Draft",
        },
      ]);
    }

    setIsModalOpen(false);
    setEditingId(null);
    setFormData(emptyForm);
    setPhotos([]);
    setPhotoError("");
  };

  const toggleStatus = (id: number) => {
    setActivities((current) =>
      current.map((activity) =>
        activity.id === id
          ? {
              ...activity,
              status:
                activity.status === "Dipublikasikan"
                  ? "Draft"
                  : "Dipublikasikan",
            }
          : activity
      )
    );
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Yakin ingin menghapus kegiatan ini?")) {
      setActivities((current) =>
        current.filter((activity) => activity.id !== id)
      );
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
                const active = item.href === "/admin/kegiatan";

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
                  Kelola Kegiatan
                </h1>

                <p className="mt-2 text-sm leading-6 text-[#6b756f]">
                  Kelola informasi dan dokumentasi kegiatan yayasan.
                </p>
              </div>

              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white shadow-sm transition hover:bg-[#102f26] focus:outline-none focus:ring-4 focus:ring-[#153f32]/15"
              >
                <span className="text-lg leading-none">+</span>
                Tambah Kegiatan
              </button>
            </div>

            {/* STATISTICS */}
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  label: "Total Kegiatan",
                  value: activities.length,
                  note: "Seluruh kegiatan yayasan",
                  icon: "◇",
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
                  value: activities.length - publishedCount,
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

            {/* ACTIVITY LIST */}
            <div className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm">
              <div className="border-b border-[#e5e8e2] px-6 py-5 sm:px-7">
                <h2 className="text-base font-bold text-[#153f32]">
                  Daftar Kegiatan Yayasan
                </h2>

                <p className="mt-1 text-sm text-[#6b756f]">
                  Daftar kegiatan beserta informasi dan dokumentasinya.
                </p>
              </div>

              <div className="divide-y divide-[#edf0eb]">
                {activities.map((activity, index) => (
                  <article
                    key={activity.id}
                    className="p-5 transition hover:bg-[#fcfcfa] sm:p-6"
                  >
                    <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">

                      {/* ACTIVITY INFORMATION */}
                      <div className="flex min-w-0 flex-1 gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] text-sm font-bold text-[#153f32]">
                          {String(index + 1).padStart(2, "0")}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold leading-6 text-[#153f32] sm:text-base">
                            {activity.title}
                          </h3>

                          <p className="mt-1 text-xs font-semibold text-[#b18d42]">
                            {activity.category}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6b756f]">
                            <span>◷ {formatDate(activity.date)}</span>
                            <span>⌖ {activity.location || "Lokasi belum ditentukan"}</span>
                          </div>

                          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6b756f]">
                            {activity.description}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                activity.status === "Dipublikasikan"
                                  ? "bg-green-50 text-green-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {activity.status}
                            </span>

                            <span className="rounded-full bg-[#f2f4f0] px-3 py-1.5 text-xs font-medium text-[#59665e]">
                              {activity.photos.length}/4 foto
                            </span>
                          </div>

                          {activity.photos.length > 0 && (
                            <div className="mt-4 grid max-w-sm grid-cols-4 gap-2">
                              {activity.photos.map((photo, photoIndex) => (
                                <img
                                  key={`${activity.id}-${photoIndex}`}
                                  src={photo}
                                  alt={`Dokumentasi ${activity.title} ${photoIndex + 1}`}
                                  className="aspect-square w-full rounded-lg object-cover"
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* ACTION BUTTONS */}
                      <div className="flex w-full flex-wrap gap-2 border-t border-[#edf0eb] pt-4 xl:w-auto xl:shrink-0 xl:justify-end xl:border-0 xl:pt-0">
                        <button
                          type="button"
                          onClick={() => toggleStatus(activity.id)}
                          className="inline-flex min-h-10 flex-1 items-center justify-center whitespace-nowrap rounded-lg border border-[#dce4dc] bg-white px-3 py-2 text-xs font-semibold !text-[#526157] transition hover:border-[#153f32] hover:bg-[#f2f5f0] hover:!text-[#153f32] sm:flex-none sm:px-4"
                        >
                          {activity.status === "Dipublikasikan"
                            ? "Jadikan Draft"
                            : "Publikasikan"}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(activity)}
                          className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold !text-[#153f32] transition hover:bg-[#dfe9df] sm:flex-none"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(activity.id)}
                          className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg bg-red-50 px-4 py-2 text-xs font-semibold !text-red-600 transition hover:bg-red-100 sm:flex-none"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </article>
                ))}

                {activities.length === 0 && (
                  <div className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2ed] text-2xl text-[#153f32]">
                      ◇
                    </div>

                    <h3 className="mt-4 font-semibold text-[#153f32]">
                      Belum Ada Kegiatan
                    </h3>

                    <p className="mt-1 text-sm text-[#6b756f]">
                      Silakan tambahkan kegiatan baru.
                    </p>

                    <button
                      type="button"
                      onClick={openAddModal}
                      className="mt-5 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#153f32] px-5 py-2 text-sm font-semibold !text-white hover:bg-[#102f26]"
                    >
                      Tambah Kegiatan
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
                  Manajemen Kegiatan
                </p>

                <h2 className="mt-2 text-xl font-bold text-[#153f32]">
                  {editingId !== null ? "Edit Kegiatan" : "Tambah Kegiatan"}
                </h2>

                <p className="mt-1 text-sm text-[#6b756f]">
                  Lengkapi informasi dan dokumentasi kegiatan.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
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
                  Nama Kegiatan
                </label>

                <input
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Masukkan nama kegiatan"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                    Kategori Kegiatan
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
                    Tanggal Kegiatan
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
                  Lokasi Kegiatan
                </label>

                <input
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  placeholder="Masukkan lokasi kegiatan"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Deskripsi Kegiatan
                </label>

                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  placeholder="Jelaskan kegiatan..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              {/* PHOTO UPLOAD */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label className="text-sm font-semibold text-[#26332e]">
                    Dokumentasi Kegiatan
                  </label>

                  <span className="text-xs font-medium text-[#6b756f]">
                    {photos.length}/4 foto
                  </span>
                </div>

                <div className="rounded-xl border border-dashed border-[#cbd6cb] bg-[#f9faf7] p-5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoChange}
                    className="hidden"
                  />

                  <div className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#edf2ed] text-2xl text-[#153f32]">
                      +
                    </div>

                    <p className="mt-3 text-sm font-semibold text-[#153f32]">
                      Unggah Foto Kegiatan
                    </p>

                    <p className="mt-1 text-xs text-[#6b756f]">
                      Format gambar JPG, PNG, atau WEBP. Maksimal 4 foto.
                    </p>

                    <button
                      type="button"
                      disabled={photos.length >= 4}
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#153f32] px-5 py-2 text-sm font-semibold !text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Pilih Foto
                    </button>
                  </div>
                </div>

                {photoError && (
                  <p className="mt-2 text-xs font-medium text-red-600">
                    {photoError}
                  </p>
                )}

                {photos.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {photos.map((photo, index) => (
                      <div
                        key={`${photo}-${index}`}
                        className="group relative overflow-hidden rounded-xl border border-[#e5e8e2]"
                      >
                        <img
                          src={photo}
                          alt={`Preview foto ${index + 1}`}
                          className="aspect-square w-full object-cover"
                        />

                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/55 px-2 py-2">
                          <span className="text-xs font-medium text-white">
                            Foto {index + 1}
                          </span>

                          <button
                            type="button"
                            onClick={() => removePhoto(index)}
                            className="text-xs font-semibold !text-white transition hover:!text-red-300"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* MODAL ACTIONS */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#e5e8e2] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#e5e8e2] px-5 py-3 text-sm font-semibold !text-[#59665e] transition hover:bg-[#f7f7f2]"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102f26]"
                >
                  {editingId !== null ? "Simpan Perubahan" : "Tambah Kegiatan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
