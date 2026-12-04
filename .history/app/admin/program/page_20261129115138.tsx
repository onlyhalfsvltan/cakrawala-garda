
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  CalendarDays,
  Newspaper,
  Images,
  Users,
  UserRound,
  Wallet,
  Menu,
  ExternalLink,
} from "lucide-react";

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
        label: "Kelola Program",
        href: "/admin/program",
        icon: BookOpen,
      },
      {
        label: "Kelola Agenda",
        href: "/admin/agenda",
        icon: CalendarDays,
      },
      {
        label: "Kelola Peserta",
        href: "/admin/agenda/peserta",
        icon: Users,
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

export default function AdminProgramPage() {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);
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
        {/* BRAND */}
        <div className="border-b border-white/10 px-7 py-7">
          <p className="text-lg font-bold tracking-wide">
            CAKRAWALA GARDA
          </p>

          <p className="mt-1 text-xs text-white/55">
            Administrator Panel
          </p>
        </div>

        {/* NAVIGATION */}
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

        {/* SIDEBAR FOOTER */}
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

            <div className="flex-1">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                Administrator Panel
              </p>

              <h1 className="mt-1 text-xl font-bold text-[#153f32] sm:text-2xl">
                Kelola Program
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
                Kelola Program
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#6b756f]">
                Tambah, ubah, dan kelola informasi program yayasan.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white shadow-sm transition hover:bg-[#102f26] focus:outline-none focus:ring-4 focus:ring-[#153f32]/15"
            >
              <span className="text-lg leading-none">+</span>
              Tambah Program
            </button>
          </div>

          {/* STATISTICS */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#6b756f]">
                  Total Program
                </p>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf2ed] text-lg text-[#153f32]">
                  ◇
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-[#153f32]">
                {programs.length}
              </p>

              <p className="mt-1 text-xs text-[#8a948d]">
                Seluruh program yayasan
              </p>
            </div>

            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#6b756f]">
                  Dipublikasikan
                </p>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-lg text-green-700">
                  ✓
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-[#153f32]">
                {publishedCount}
              </p>

              <p className="mt-1 text-xs text-[#8a948d]">
                Program tampil di website
              </p>
            </div>

            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#6b756f]">
                  Draft
                </p>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-700">
                  ◷
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-[#153f32]">
                {programs.length - publishedCount}
              </p>

              <p className="mt-1 text-xs text-[#8a948d]">
                Belum dipublikasikan
              </p>
            </div>
          </div>

          {/* PROGRAM LIST */}
          <div className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm">
            <div className="border-b border-[#e5e8e2] px-6 py-5 sm:px-7">
              <h2 className="text-base font-bold text-[#153f32]">
                Daftar Program Yayasan
              </h2>

              <p className="mt-1 text-sm text-[#6b756f]">
                Informasi program yang tersedia pada website.
              </p>
            </div>

            <div className="divide-y divide-[#edf0eb]">
              {programs.map((program, index) => (
                <article
                  key={program.id}
                  className="p-5 transition hover:bg-[#fcfcfa] sm:p-6"
                >
                  <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                    {/* PROGRAM INFORMATION */}
                    <div className="flex min-w-0 flex-1 gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] text-sm font-bold text-[#153f32]">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-bold leading-6 text-[#153f32] sm:text-base">
                          {program.title}
                        </h3>

                        <p className="mt-1 text-xs font-semibold text-[#b18d42]">
                          {program.category}
                        </p>

                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b756f]">
                          {program.description}
                        </p>

                        <div className="mt-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                              program.status === "Dipublikasikan"
                                ? "bg-green-50 text-green-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {program.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="flex w-full flex-wrap gap-2 border-t border-[#edf0eb] pt-4 xl:w-auto xl:shrink-0 xl:justify-end xl:border-0 xl:pt-0">
                      <button
                        type="button"
                        onClick={() => toggleStatus(program.id)}
                        className="inline-flex min-h-10 flex-1 items-center justify-center whitespace-nowrap rounded-lg border border-[#dce4dc] bg-white px-3 py-2 text-xs font-semibold !text-[#526157] transition hover:border-[#153f32] hover:bg-[#f2f5f0] hover:!text-[#153f32] sm:flex-none sm:px-4"
                      >
                        {program.status === "Dipublikasikan"
                          ? "Jadikan Draft"
                          : "Publikasikan"}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(program)}
                        className="inline-flex min-h-10 flex-1 items-center justify-center whitespace-nowrap rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold !text-[#153f32] transition hover:bg-[#dfe9df] sm:flex-none"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(program.id)}
                        className="inline-flex min-h-10 flex-1 items-center justify-center whitespace-nowrap rounded-lg bg-red-50 px-4 py-2 text-xs font-semibold !text-red-600 transition hover:bg-red-100 sm:flex-none"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              {programs.length === 0 && (
                <div className="px-6 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2ed] text-2xl text-[#153f32]">
                    ◇
                  </div>

                  <h3 className="mt-4 font-semibold text-[#153f32]">
                    Belum Ada Program
                  </h3>

                  <p className="mt-1 text-sm text-[#6b756f]">
                    Silakan tambahkan program baru.
                  </p>

                  <button
                    type="button"
                    onClick={openAddModal}
                    className="mt-5 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#153f32] px-5 py-2 text-sm font-semibold !text-white hover:bg-[#102f26]"
                  >
                    Tambah Program
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* FOOTER */}
          <footer className="border-t border-[#e2e7e1] pt-5 text-center text-xs text-[#929b94]">
            © 2026 Yayasan Cakrawala Garda Indonesia. Administrator Panel.
          </footer>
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
                  Manajemen Program
                </p>

                <h2 className="mt-2 text-xl font-bold text-[#153f32]">
                  {editingId !== null ? "Edit Program" : "Tambah Program"}
                </h2>

                <p className="mt-1 text-sm text-[#6b756f]">
                  Lengkapi informasi program yayasan.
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
                  Nama Program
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
                  placeholder="Masukkan nama program"
                  className={inputClass}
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
                    setFormData({
                      ...formData,
                      category: e.target.value,
                    })
                  }
                  placeholder="Contoh: Pendidikan"
                  className={inputClass}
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
                  className={`${inputClass} resize-none`}
                />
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
                  {editingId !== null
                    ? "Simpan Perubahan"
                    : "Tambah Program"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
