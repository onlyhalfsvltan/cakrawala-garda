
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  MapPin,
  Clock,
  Users,
  Image as ImageIcon,
  Upload,
  Eye,
  EyeOff,
  Menu,
  LayoutDashboard,
  Newspaper,
  Images,
  UserRound,
  Wallet,
  ExternalLink,
  LoaderCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type AgendaStatus = "Draft" | "Dipublikasikan";

type Agenda = {
  id: string;
  title: string;
  category: string;
  description: string;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  location: string | null;
  image_url: string | null;
  quota: number | null;
  status: AgendaStatus;
  created_at: string;
};

type AgendaForm = {
  title: string;
  category: string;
  description: string;
  event_date: string;
  start_time: string;
  end_time: string;
  location: string;
  quota: string;
  status: AgendaStatus;
};

const BUCKET_NAME = "content-images";

const categories = [
  "Sosial dan Kemasyarakatan",
  "Relawan dan Tanggap Bencana",
  "Pendidikan dan Pelatihan Kerja",
  "Pemberdayaan dan Pendampingan UMKM",
  "Pelatihan Kerja ke Jepang",
  "Seminar",
  "Pelatihan",
  "Lainnya",
];

const initialForm: AgendaForm = {
  title: "",
  category: "",
  description: "",
  event_date: "",
  start_time: "",
  end_time: "",
  location: "",
  quota: "",
  status: "Draft",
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

function formatDate(date: string) {
  if (!date) return "-";

  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(time: string | null) {
  if (!time) return "";

  return time.slice(0, 5).replace(":", ".");
}

export default function AdminAgendaPage() {
  const supabase = useMemo(() => createClient(), []);
  const pathname = usePathname();

  const [agendas, setAgendas] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Informasi administrator
  const [adminName, setAdminName] = useState("Administrator");
  const [adminRole, setAdminRole] = useState("Admin Yayasan");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAgenda, setEditingAgenda] = useState<Agenda | null>(null);

  const [form, setForm] = useState<AgendaForm>(initialForm);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua Kategori");
  const [statusFilter, setStatusFilter] = useState("Semua Status");

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Mengambil data agenda
  const loadAgendas = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");

    const { data, error } = await supabase
      .from("agendas")
      .select("*")
      .order("event_date", { ascending: false });

    if (error) {
      console.error("Gagal mengambil data agenda:", error);
      setErrorMessage(`Gagal mengambil data agenda: ${error.message}`);
      setAgendas([]);
      setLoading(false);
      return;
    }

    setAgendas((data ?? []) as Agenda[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void loadAgendas();
  }, [loadAgendas]);

  // Mengambil nama dan role administrator dari API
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

  const filteredAgendas = agendas.filter((agenda) => {
    const matchesSearch =
      agenda.title.toLowerCase().includes(search.toLowerCase()) ||
      agenda.category.toLowerCase().includes(search.toLowerCase()) ||
      (agenda.location ?? "").toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      categoryFilter === "Semua Kategori" ||
      agenda.category === categoryFilter;

    const matchesStatus =
      statusFilter === "Semua Status" ||
      agenda.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const publishedCount = agendas.filter(
    (agenda) => agenda.status === "Dipublikasikan"
  ).length;

  const draftCount = agendas.filter(
    (agenda) => agenda.status === "Draft"
  ).length;

  function openAddModal() {
    setEditingAgenda(null);
    setForm(initialForm);
    setSelectedImage(null);
    setImagePreview("");
    setMessage("");
    setErrorMessage("");
    setModalOpen(true);
  }

  function openEditModal(agenda: Agenda) {
    setEditingAgenda(agenda);

    setForm({
      title: agenda.title,
      category: agenda.category,
      description: agenda.description,
      event_date: agenda.event_date,
      start_time: agenda.start_time ?? "",
      end_time: agenda.end_time ?? "",
      location: agenda.location ?? "",
      quota: agenda.quota?.toString() ?? "",
      status: agenda.status,
    });

    setSelectedImage(null);
    setImagePreview(agenda.image_url ?? "");
    setMessage("");
    setErrorMessage("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingAgenda(null);
    setForm(initialForm);
    setSelectedImage(null);
    setImagePreview("");
    setMessage("");
    setErrorMessage("");
  }

  function handleInputChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setErrorMessage("");

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setErrorMessage("Format gambar harus JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Ukuran gambar maksimal 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  }

  async function uploadImage(file: File): Promise<string> {
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `agendas/${crypto.randomUUID()}.${extension}`;

    const { data: uploadData, error: uploadError } =
      await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

    if (uploadError) {
      console.error("Detail error upload poster:", uploadError);

      if (
        uploadError.message.toLowerCase().includes("bucket not found")
      ) {
        throw new Error(
          `Bucket "${BUCKET_NAME}" tidak ditemukan di Supabase Storage. Periksa nama bucket dan pastikan bucket tersebut sudah dibuat.`
        );
      }

      if (
        uploadError.message.toLowerCase().includes("row-level security") ||
        uploadError.message.toLowerCase().includes("permission")
      ) {
        throw new Error(
          "Tidak memiliki izin untuk mengunggah poster. Periksa Storage Policies bucket content-images."
        );
      }

      throw new Error(`Gagal mengunggah poster: ${uploadError.message}`);
    }

    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(uploadData.path);

    return publicUrlData.publicUrl;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");
    setMessage("");

    if (
      !form.title.trim() ||
      !form.category ||
      !form.description.trim() ||
      !form.event_date
    ) {
      setErrorMessage("Mohon lengkapi semua informasi wajib.");
      return;
    }

    if (
      form.start_time &&
      form.end_time &&
      form.end_time < form.start_time
    ) {
      setErrorMessage(
        "Waktu selesai tidak boleh lebih awal dari waktu mulai."
      );
      return;
    }

    setSaving(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error(
          "Sesi admin tidak ditemukan. Silakan login kembali."
        );
      }

      let imageUrl = editingAgenda?.image_url ?? null;

      if (selectedImage) {
        imageUrl = await uploadImage(selectedImage);
      }

      const agendaData = {
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        event_date: form.event_date,
        start_time: form.start_time || null,
        end_time: form.end_time || null,
        location: form.location.trim() || null,
        quota: form.quota ? Number(form.quota) : null,
        image_url: imageUrl,
        status: form.status,
        updated_at: new Date().toISOString(),
      };

      if (editingAgenda) {
        const { error } = await supabase
          .from("agendas")
          .update(agendaData)
          .eq("id", editingAgenda.id);

        if (error) throw error;

        setMessage("Agenda berhasil diperbarui.");
      } else {
        const { error } = await supabase.from("agendas").insert({
          ...agendaData,
          created_by: user.id,
        });

        if (error) throw error;

        setMessage("Agenda berhasil ditambahkan.");
      }

      setModalOpen(false);
      setEditingAgenda(null);
      setForm(initialForm);
      setSelectedImage(null);
      setImagePreview("");

      await loadAgendas();
    } catch (error) {
      console.error("Gagal menyimpan agenda:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan agenda."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(agenda: Agenda) {
    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus agenda "${agenda.title}"?`
    );

    if (!confirmed) return;

    setErrorMessage("");
    setMessage("");

    const { error } = await supabase
      .from("agendas")
      .delete()
      .eq("id", agenda.id);

    if (error) {
      console.error("Gagal menghapus agenda:", error);
      setErrorMessage(`Gagal menghapus agenda: ${error.message}`);
      return;
    }

    setMessage("Agenda berhasil dihapus.");
    await loadAgendas();
  }

  async function toggleStatus(agenda: Agenda) {
    const nextStatus: AgendaStatus =
      agenda.status === "Dipublikasikan"
        ? "Draft"
        : "Dipublikasikan";

    const { error } = await supabase
      .from("agendas")
      .update({
        status: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", agenda.id);

    if (error) {
      console.error("Gagal mengubah status agenda:", error);
      setErrorMessage(`Gagal mengubah status: ${error.message}`);
      return;
    }

    setMessage(`Agenda berhasil diubah menjadi ${nextStatus}.`);
    await loadAgendas();
  }

  return (
    <div className="min-h-screen bg-[#f7f7f2] text-[#26332e]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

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
        </div>
      </aside>

      <main className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#e7e9e2] bg-white/95 px-5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#153f32] hover:bg-[#f2f3ed] lg:hidden"
              aria-label="Buka menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <h1 className="text-lg font-bold text-[#153f32]">
                Kelola Agenda
              </h1>
              <p className="hidden text-xs text-[#7b857e] sm:block">
                Kelola informasi agenda dan kegiatan yayasan
              </p>
            </div>
          </div>

          {/* Informasi administrator */}
          <div className="flex min-w-0 items-center gap-3">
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
        </header>

        <div className="px-5 py-8 sm:px-8">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold text-[#153f32]">
                Agenda Yayasan
              </h2>
              <p className="mt-1 text-sm text-[#7b857e]">
                Tambah, edit, dan atur publikasi agenda yayasan.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                href="/admin/agenda/peserta"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#153f32] bg-white px-5 py-3 text-sm font-semibold text-[#153f32] transition hover:bg-[#edf3ef]"
              >
                <Users size={18} />
                Kelola Peserta
              </Link>

              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26]"
              >
                <Plus size={18} />
                Tambah Agenda
              </button>
            </div>
          </div>

          {message && (
            <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {message}
            </div>
          )}

          {errorMessage && !modalOpen && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </div>
          )}

          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#e8eae3] bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#7b857e]">Total Agenda</p>
                <CalendarDays className="text-[#153f32]" size={20} />
              </div>
              <p className="mt-3 text-3xl font-bold text-[#153f32]">
                {agendas.length}
              </p>
            </div>

            <div className="rounded-2xl border border-[#e8eae3] bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#7b857e]">Dipublikasikan</p>
                <Eye className="text-green-600" size={20} />
              </div>
              <p className="mt-3 text-3xl font-bold text-green-700">
                {publishedCount}
              </p>
            </div>

            <div className="rounded-2xl border border-[#e8eae3] bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#7b857e]">Draft</p>
                <EyeOff className="text-amber-600" size={20} />
              </div>
              <p className="mt-3 text-3xl font-bold text-amber-600">
                {draftCount}
              </p>
            </div>
          </div>

          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#e8eae3] bg-white p-4 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9aa29b]"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari judul, kategori, atau lokasi agenda..."
                className="w-full rounded-xl border border-[#e5e8e1] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#153f32]"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="rounded-xl border border-[#e5e8e1] bg-white px-4 py-3 text-sm outline-none focus:border-[#153f32]"
            >
              <option>Semua Kategori</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-[#e5e8e1] bg-white px-4 py-3 text-sm outline-none focus:border-[#153f32]"
            >
              <option>Semua Status</option>
              <option>Dipublikasikan</option>
              <option>Draft</option>
            </select>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#e8eae3] bg-white">
            <div className="flex items-center justify-between border-b border-[#edf0e9] px-5 py-5">
              <div>
                <h3 className="font-bold text-[#153f32]">
                  Daftar Agenda
                </h3>
                <p className="mt-1 text-xs text-[#89928b]">
                  {filteredAgendas.length} agenda ditemukan
                </p>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-3 py-16 text-sm text-[#7b857e]">
                <LoaderCircle className="animate-spin" size={20} />
                Memuat data agenda...
              </div>
            ) : filteredAgendas.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <CalendarDays
                  size={38}
                  className="mx-auto text-[#b7c0b8]"
                />
                <p className="mt-3 font-semibold text-[#526057]">
                  Belum ada agenda
                </p>
                <p className="mt-1 text-sm text-[#929b94]">
                  Tambahkan agenda pertama yayasan melalui tombol Tambah Agenda.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#edf0e9]">
                {filteredAgendas.map((agenda) => (
                  <div
                    key={agenda.id}
                    className="flex flex-col gap-4 p-5 transition hover:bg-[#fbfcf9] md:flex-row md:items-center"
                  >
                    <div className="h-28 w-full shrink-0 overflow-hidden rounded-xl bg-[#f0f2ec] md:w-40">
                      {agenda.image_url ? (
                        <img
                          src={agenda.image_url}
                          alt={agenda.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[#a1aaa2]">
                          <ImageIcon size={30} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#edf3ef] px-3 py-1 text-[11px] font-semibold text-[#153f32]">
                          {agenda.category}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                            agenda.status === "Dipublikasikan"
                              ? "bg-green-50 text-green-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {agenda.status}
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-[#26332e]">
                        {agenda.title}
                      </h4>

                      <p className="mt-1 line-clamp-2 text-sm text-[#7b857e]">
                        {agenda.description}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#7b857e]">
                        <span className="flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          {formatDate(agenda.event_date)}
                        </span>

                        {(agenda.start_time || agenda.end_time) && (
                          <span className="flex items-center gap-1.5">
                            <Clock size={14} />
                            {formatTime(agenda.start_time)}
                            {agenda.end_time
                              ? ` - ${formatTime(agenda.end_time)}`
                              : ""}
                          </span>
                        )}

                        {agenda.location && (
                          <span className="flex items-center gap-1.5">
                            <MapPin size={14} />
                            {agenda.location}
                          </span>
                        )}

                        {agenda.quota !== null && (
                          <span className="flex items-center gap-1.5">
                            <Users size={14} />
                            Kuota {agenda.quota} peserta
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 md:flex-col">
                      <button
                        type="button"
                        onClick={() => toggleStatus(agenda)}
                        title={
                          agenda.status === "Dipublikasikan"
                            ? "Jadikan Draft"
                            : "Publikasikan"
                        }
                        className="rounded-lg border border-[#e5e8e1] p-2.5 text-[#647168] transition hover:bg-[#edf3ef] hover:text-[#153f32]"
                      >
                        {agenda.status === "Dipublikasikan" ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(agenda)}
                        title="Edit agenda"
                        className="rounded-lg border border-[#e5e8e1] p-2.5 text-[#647168] transition hover:bg-[#edf3ef] hover:text-[#153f32]"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(agenda)}
                        title="Hapus agenda"
                        className="rounded-lg border border-red-100 p-2.5 text-red-500 transition hover:bg-red-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/50 px-4 py-6 backdrop-blur-sm sm:py-10">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#edf0e9] px-6 py-5">
              <div>
                <h2 className="font-bold text-[#153f32]">
                  {editingAgenda ? "Edit Agenda" : "Tambah Agenda"}
                </h2>
                <p className="mt-1 text-xs text-[#89928b]">
                  Lengkapi informasi agenda yayasan.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-[#89928b] transition hover:bg-[#f2f3ed] hover:text-[#26332e]"
                aria-label="Tutup modal"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
              {errorMessage && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMessage}
                </div>
              )}

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#34433a]">
                  Poster / Foto Agenda
                </label>

                <div className="flex min-h-48 items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#d9dfd6] bg-[#fafbf8]">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Preview poster agenda"
                      className="max-h-64 w-full object-contain"
                    />
                  ) : (
                    <div className="py-10 text-center text-[#a0aaa1]">
                      <ImageIcon size={35} className="mx-auto" />
                      <p className="mt-2 text-xs">
                        Belum ada poster yang dipilih
                      </p>
                    </div>
                  )}
                </div>

                <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#cbd5ca] bg-[#f8f9f5] px-4 py-3 transition hover:bg-[#f0f3ec]">
                  <span className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#153f32] px-3 py-2 text-xs font-semibold text-white">
                    <Upload size={14} />
                    Choose File
                  </span>
                  <span className="min-w-0 truncate text-xs text-[#69756d]">
                    {selectedImage?.name ||
                      (editingAgenda?.image_url
                        ? "Gunakan poster saat ini atau pilih poster baru"
                        : "Pilih gambar poster agenda")}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                <p className="mt-2 text-[11px] text-[#89928b]">
                  Format gambar JPG, PNG, atau WebP. Maksimal 5 MB.
                </p>
              </div>

              <div>
                <label
                  htmlFor="title"
                  className="mb-2 block text-xs font-semibold text-[#34433a]"
                >
                  Judul Agenda *
                </label>
                <input
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={handleInputChange}
                  required
                  placeholder="Masukkan judul agenda"
                  className="w-full rounded-xl border border-[#dfe4dc] px-4 py-3 text-sm outline-none transition focus:border-[#153f32]"
                />
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-xs font-semibold text-[#34433a]"
                >
                  Kategori Agenda *
                </label>
                <select
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleInputChange}
                  required
                  className="w-full rounded-xl border border-[#dfe4dc] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#153f32]"
                >
                  <option value="">Pilih kategori agenda</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-xs font-semibold text-[#34433a]"
                >
                  Deskripsi Agenda *
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleInputChange}
                  required
                  rows={4}
                  placeholder="Tuliskan deskripsi lengkap agenda..."
                  className="w-full resize-y rounded-xl border border-[#dfe4dc] px-4 py-3 text-sm outline-none transition focus:border-[#153f32]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="event_date"
                    className="mb-2 block text-xs font-semibold text-[#34433a]"
                  >
                    Tanggal Agenda *
                  </label>
                  <input
                    id="event_date"
                    name="event_date"
                    type="date"
                    value={form.event_date}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-xl border border-[#dfe4dc] px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="location"
                    className="mb-2 block text-xs font-semibold text-[#34433a]"
                  >
                    Lokasi Agenda
                  </label>
                  <input
                    id="location"
                    name="location"
                    value={form.location}
                    onChange={handleInputChange}
                    placeholder="Contoh: Jakarta Barat"
                    className="w-full rounded-xl border border-[#dfe4dc] px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="start_time"
                    className="mb-2 block text-xs font-semibold text-[#34433a]"
                  >
                    Waktu Mulai
                  </label>
                  <input
                    id="start_time"
                    name="start_time"
                    type="time"
                    value={form.start_time}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-[#dfe4dc] px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="end_time"
                    className="mb-2 block text-xs font-semibold text-[#34433a]"
                  >
                    Waktu Selesai
                  </label>
                  <input
                    id="end_time"
                    name="end_time"
                    type="time"
                    value={form.end_time}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-[#dfe4dc] px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="quota"
                    className="mb-2 block text-xs font-semibold text-[#34433a]"
                  >
                    Kuota Peserta
                  </label>
                  <input
                    id="quota"
                    name="quota"
                    type="number"
                    min="1"
                    value={form.quota}
                    onChange={handleInputChange}
                    placeholder="Contoh: 50"
                    className="w-full rounded-xl border border-[#dfe4dc] px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="status"
                    className="mb-2 block text-xs font-semibold text-[#34433a]"
                  >
                    Status Publikasi
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={form.status}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border border-[#dfe4dc] bg-white px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Dipublikasikan">
                      Dipublikasikan
                    </option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[#edf0e9] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-[#dfe4dc] px-5 py-3 text-sm font-semibold text-[#526057] transition hover:bg-[#f5f6f2] disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#153f32] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  {saving
                    ? "Menyimpan..."
                    : editingAgenda
                      ? "Simpan Perubahan"
                      : "Simpan Agenda"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
