
"use client";

import { useState } from "react";
import Link from "next/link";

type Program = {
  id: number;
  title: string;
  category: string;
  description: string;
  status: "Dipublikasikan" | "Draft";
};

const initialPrograms: Program[] = [
  {
    id: 1,
    title: "Sosial dan Kemasyarakatan",
    category: "Program Sosial",
    description:
      "Program kepedulian sosial untuk membantu masyarakat dan kelompok yang membutuhkan.",
    status: "Dipublikasikan",
  },
  {
    id: 2,
    title: "Relawan dan Tanggap Bencana",
    category: "Kemanusiaan",
    description:
      "Kegiatan relawan, bantuan kemanusiaan, dan dukungan bagi masyarakat terdampak bencana.",
    status: "Dipublikasikan",
  },
  {
    id: 3,
    title: "Pendidikan dan Pelatihan Kerja",
    category: "Pendidikan",
    description:
      "Peningkatan kualitas sumber daya manusia melalui pendidikan dan pelatihan keterampilan.",
    status: "Dipublikasikan",
  },
  {
    id: 4,
    title: "Pemberdayaan dan Pendampingan UMKM",
    category: "Pemberdayaan",
    description:
      "Pendampingan dan pengembangan usaha mikro, kecil, dan menengah.",
    status: "Draft",
  },
];

const emptyForm = {
  title: "",
  category: "",
  description: "",
};

export default function AdminProgramPage() {
  const [programs, setPrograms] = useState(initialPrograms);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState(emptyForm);

  const publishedCount = programs.filter(
    (program) => program.status === "Dipublikasikan"
  ).length;

  const openAddModal = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setIsModalOpen(true);
  };

  const openEditModal = (program: Program) => {
    setEditingId(program.id);
    setFormData({
      title: program.title,
      category: program.category,
      description: program.description,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.category.trim()) return;

    if (editingId !== null) {
      setPrograms((current) =>
        current.map((program) =>
          program.id === editingId
            ? { ...program, ...formData }
            : program
        )
      );
    } else {
      setPrograms((current) => [
        ...current,
        {
          id: Math.max(0, ...current.map((item) => item.id)) + 1,
          ...formData,
          status: "Draft",
        },
      ]);
    }

    setIsModalOpen(false);
    setFormData(emptyForm);
    setEditingId(null);
  };

  const handleDelete = (id: number) => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus program ini?"
    );

    if (confirmed) {
      setPrograms((current) =>
        current.filter((program) => program.id !== id)
      );
    }
  };

  const toggleStatus = (id: number) => {
    setPrograms((current) =>
      current.map((program) =>
        program.id === id
          ? {
              ...program,
              status:
                program.status === "Dipublikasikan"
                  ? "Draft"
                  : "Dipublikasikan",
            }
          : program
      )
    );
  };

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
              <Link
                href="/admin/dashboard"
                className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2] hover:text-[#153f32]"
              >
                Dashboard
              </Link>

              <Link
                href="/admin/program"
                className="block rounded-lg bg-[#153f32] px-4 py-3 font-semibold text-white"
              >
                Kelola Program
              </Link>

              <Link
                href="/admin/kegiatan"
                className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2] hover:text-[#153f32]"
              >
                Kelola Kegiatan
              </Link>

              <Link
                href="/admin/berita"
                className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2] hover:text-[#153f32]"
              >
                Kelola Berita
              </Link>

              <Link
                href="/admin/galeri"
                className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2] hover:text-[#153f32]"
              >
                Kelola Galeri
              </Link>

              <Link
                href="/admin/anggota"
                className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2] hover:text-[#153f32]"
              >
                Data Anggota
              </Link>

              <Link
                href="/admin/donasi"
                className="block rounded-lg px-4 py-3 text-[#6b756f] hover:bg-[#f7f7f2] hover:text-[#153f32]"
              >
                Data Donasi
              </Link>

              <div className="my-4 border-t border-[#e5e8e2]" />

              <Link
                href="/admin/login"
                className="block rounded-lg px-4 py-3 text-red-600 hover:bg-red-50"
              >
                Keluar
              </Link>
            </nav>
          </aside>

          {/* MAIN CONTENT */}
          <section className="min-w-0 space-y-7">

            {/* HEADER */}
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold uppercase tracking-widest text-[#b18d42]">
                  Manajemen Konten
                </p>
                <h1 className="mt-2 text-3xl font-bold text-[#153f32]">
                  Kelola Program
                </h1>
                <p className="mt-2 text-sm leading-7 text-[#6b756f]">
                  Tambah, ubah, dan kelola informasi program yayasan.
                </p>
              </div>

              <button
                onClick={openAddModal}
                className="rounded-lg bg-[#153f32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26]"
              >
                + Tambah Program
              </button>
            </div>

            {/* STATISTICS */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5">
                <p className="text-sm text-[#6b756f]">Total Program</p>
                <p className="mt-3 text-3xl font-bold text-[#153f32]">
                  {programs.length}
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
                  {programs.length - publishedCount}
                </p>
              </div>
            </div>

            {/* PROGRAM LIST */}
            <div className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white">
              <div className="border-b border-[#e5e8e2] p-6">
                <h2 className="font-bold text-[#153f32]">
                  Daftar Program Yayasan
                </h2>
                <p className="mt-1 text-sm text-[#6b756f]">
                  Informasi program yang tersedia pada website.
                </p>
              </div>

              <div className="divide-y divide-[#e5e8e2]">
                {programs.map((program, index) => (
                  <div
                    key={program.id}
                    className="flex flex-col gap-5 p-6 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="flex min-w-0 gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] font-bold text-[#153f32]">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-bold text-[#153f32]">
                          {program.title}
                        </h3>

                        <p className="mt-1 text-xs font-semibold text-[#b18d42]">
                          {program.category}
                        </p>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-[#6b756f]">
                          {program.description}
                        </p>

                        <span
                          className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            program.status === "Dipublikasikan"
                              ? "bg-green-50 text-green-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {program.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        onClick={() => toggleStatus(program.id)}
                        className="rounded-lg border border-[#e5e8e2] px-3 py-2 text-xs font-semibold text-[#6b756f] hover:bg-[#f7f7f2]"
                      >
                        {program.status === "Dipublikasikan"
                          ? "Jadikan Draft"
                          : "Publikasikan"}
                      </button>

                      <button
                        onClick={() => openEditModal(program)}
                        className="rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold text-[#153f32] hover:bg-[#dfe9df]"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(program.id)}
                        className="rounded-lg bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-100"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}

                {programs.length === 0 && (
                  <div className="p-10 text-center text-sm text-[#6b756f]">
                    Belum ada program. Silakan tambahkan program baru.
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
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#153f32]">
                  {editingId !== null ? "Edit Program" : "Tambah Program"}
                </h2>
                <p className="mt-1 text-sm text-[#6b756f]">
                  Lengkapi informasi program yayasan.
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
                  Nama Program
                </label>
                <input
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Masukkan nama program"
                  className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Kategori Program
                </label>
                <input
                  required
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  placeholder="Contoh: Pendidikan"
                  className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Deskripsi Program
                </label>
                <textarea
                  rows={5}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      description: e.target.value,
                    })
                  }
                  placeholder="Jelaskan tujuan dan kegiatan program..."
                  className="w-full resize-none rounded-lg border border-[#e5e8e2] px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                />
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
                  {editingId !== null ? "Simpan Perubahan" : "Tambah Program"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
