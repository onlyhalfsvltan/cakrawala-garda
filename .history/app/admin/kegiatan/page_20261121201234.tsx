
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

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remaining = 4 - photos.length;

    if (files.length > remaining) {
      setPhotoError(`Maksimal 4 foto. Kamu masih bisa menambahkan ${remaining} foto.`);
      e.target.value = "";
      return;
    }

    const validFiles = files.filter((file) => file.type.startsWith("image/"));

    if (validFiles.length !== files.length) {
      setPhotoError("File yang dipilih harus berupa gambar.");
      return;
    }

    const newPhotos = validFiles.map((file) => URL.createObjectURL(file));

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
              <Link href="/admin/kegiatan" className="block rounded-lg bg-[#153f32] px-4 py-3 font-semibold text-white">
                Kelola Kegiatan
              </Link>
              <Link href="/admin/berita" className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2]">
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
                  Kelola Kegiatan
                </h1>
                <p className="mt-2 text-sm leading-7 text-[#6b756f]">
                  Kelola informasi dan dokumentasi kegiatan yayasan.
                </p>
              </div>

              <button
                onClick={openAddModal}
                className="rounded-lg bg-[#153f32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#102f26]"
              >
                + Tambah Kegiatan
              </button>
            </div>

            {/* STATISTICS */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5">
                <p className="text-sm text-[#6b756f]">Total Kegiatan</p>
                <p className="mt-3 text-3xl font-bold text-[#153f32]">
                  {activities.length}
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
                  {activities.length - publishedCount}
                </p>
              </div>
            </div>

            {/* ACTIVITY LIST */}
            <div className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white">
              <div className="border-b border-[#e5e8e2] p-6">
                <h2 className="font-bold text-[#153f32]">
                  Daftar Kegiatan
                </h2>
                <p className="mt-1 text-sm text-[#6b756f]">
                  Daftar kegiatan beserta dokumentasinya.
                </p>
              </div>

              <div className="divide-y divide-[#e5e8e2]">
                {activities.map((activity, index) => (
                  <div key={activity.id} className="flex flex-col gap-5 p-6 xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex min-w-0 gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] font-bold text-[#153f32]">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-bold text-[#153f32]">
                          {activity.title}
                        </h3>
                        <p className="mt-1 text-xs font-semibold text-[#b18d42]">
                          {activity.category}
                        </p>
                        <p className="mt-2 text-sm text-[#6b756f]">
                          {activity.date || "Tanggal belum ditentukan"} · {activity.location || "Lokasi belum ditentukan"}
                        </p>
                        <p className="mt-2 max-w-xl text-sm leading-6 text-[#6b756f]">
                          {activity.description}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${activity.status === "Dipublikasikan" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                            {activity.status}
                          </span>
                          <span className="text-xs text-[#6b756f]">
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

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        onClick={() => toggleStatus(activity.id)}
                        className="rounded-lg border border-[#e5e8e2] px-3 py-2 text-xs font-semibold text-[#6b756f] hover:bg-[#f7f7f2]"
                      >
                        {activity.status === "Dipublikasikan" ? "Jadikan Draft" : "Publikasikan"}
                      </button>
                      <button
                        onClick={() => openEditModal(activity)}
                        className="rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold text-[#153f32] hover:bg-[#dfe9df]"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(activity.id)}
                        className="rounded-lg bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}

                {activities.length === 0 && (
                  <div className="p-10 text-center text-sm text-[#6b756f]">
                    Belum ada kegiatan yang ditambahkan.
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
                  {editingId !== null ? "Edit Kegiatan" : "Tambah Kegiatan"}
                </h2>
                <p className="mt-1 text-sm text-[#6b756f]">
                  Lengkapi informasi dan dokumentasi kegiatan.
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
                  Nama Kegiatan
                </label>
                <input
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Masukkan nama kegiatan"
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
                    Tanggal Kegiatan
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
                  Lokasi
                </label>
                <input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Masukkan lokasi kegiatan"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Deskripsi
                </label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Jelaskan kegiatan..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              {/* PHOTO UPLOAD */}
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label className="block text-sm font-semibold text-[#26332e]">
                    Dokumentasi Kegiatan
                  </label>
                  <span className="text-xs text-[#6b756f]">
                    {photos.length}/4 foto
                  </span>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoChange}
                  disabled={photos.length >= 4}
                  className="hidden"
                />

                <button
                  type="button"
                  disabled={photos.length >= 4}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-xl border-2 border-dashed border-[#cbd5ca] bg-[#f7f7f2] px-5 py-8 text-center transition hover:border-[#153f32] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="text-2xl">📷</span>
                  <span className="mt-2 block text-sm font-semibold text-[#153f32]">
                    Pilih Foto Kegiatan
                  </span>
                  <span className="mt-1 block text-xs text-[#6b756f]">
                    Maksimal 4 gambar untuk setiap kegiatan
                  </span>
                </button>

                {photoError && (
                  <p className="mt-2 text-xs text-red-600">{photoError}</p>
                )}

                {photos.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {photos.map((photo, index) => (
                      <div key={`${photo}-${index}`} className="relative">
                        <img
                          src={photo}
                          alt={`Foto kegiatan ${index + 1}`}
                          className="aspect-square w-full rounded-lg object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(index)}
                          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-sm text-white hover:bg-red-700"
                          aria-label={`Hapus foto ${index + 1}`}
                        >
                          ×
                        </button>
                      </div>
                    ))}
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
