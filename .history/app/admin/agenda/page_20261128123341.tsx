
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Agenda = {
  id: string;
  title: string;
  category: string;
  description: string;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  location: string;
  image_url: string | null;
  quota: number;
  status: "Draft" | "Dipublikasikan";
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
  status: "Draft" | "Dipublikasikan";
};

const categories = [
  "Pemberdayaan UMKM",
  "Sosial Kemanusiaan",
  "Relawan dan Tanggap Bencana",
  "Pelatihan Kerja",
  "Pelatihan Kerja ke Jepang",
  "Pelatihan Kerja ke Australia",
];

const initialForm: AgendaForm = {
  title: "",
  category: categories[0],
  description: "",
  event_date: "",
  start_time: "",
  end_time: "",
  location: "",
  quota: "0",
  status: "Draft",
};

const inputClass =
  "w-full rounded-xl border border-[#e5e8e2] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#a0aaa2] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10";

function formatDate(date: string) {
  if (!date) return "-";

  const [year, month, day] = date.split("-").map(Number);

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function formatTime(time: string | null) {
  return time ? time.slice(0, 5) : "";
}

export default function AdminAgendaPage() {
  const supabase = useMemo(() => createClient(), []);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [agendas, setAgendas] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua Kategori");
  const [statusFilter, setStatusFilter] = useState("Semua Status");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AgendaForm>(initialForm);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState("");
  const [existingImage, setExistingImage] = useState<string | null>(null);

  const loadAgendas = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("agendas")
      .select("*")
      .order("event_date", { ascending: false });

    if (fetchError) {
      console.error("Gagal mengambil agenda:", fetchError);
      setError("Gagal mengambil data agenda. Silakan coba kembali.");
      setLoading(false);
      return;
    }

    setAgendas((data || []) as Agenda[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void loadAgendas();
  }, [loadAgendas]);

  const filteredAgendas = useMemo(() => {
    return agendas.filter((agenda) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        agenda.title.toLowerCase().includes(keyword) ||
        agenda.location.toLowerCase().includes(keyword) ||
        agenda.description.toLowerCase().includes(keyword);

      const matchesCategory =
        categoryFilter === "Semua Kategori" ||
        agenda.category === categoryFilter;

      const matchesStatus =
        statusFilter === "Semua Status" ||
        agenda.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [agendas, search, categoryFilter, statusFilter]);

  const publishedCount = agendas.filter(
    (item) => item.status === "Dipublikasikan"
  ).length;

  const draftCount = agendas.filter(
    (item) => item.status === "Draft"
  ).length;

  const openCreateModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setSelectedFile(null);
    setPreviewImage("");
    setExistingImage(null);
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const openEditModal = (agenda: Agenda) => {
    setEditingId(agenda.id);

    setForm({
      title: agenda.title,
      category: agenda.category,
      description: agenda.description,
      event_date: agenda.event_date,
      start_time: formatTime(agenda.start_time),
      end_time: formatTime(agenda.end_time),
      location: agenda.location,
      quota: String(agenda.quota),
      status: agenda.status,
    });

    setSelectedFile(null);
    setPreviewImage(agenda.image_url || "");
    setExistingImage(agenda.image_url);
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setSelectedFile(null);
    setPreviewImage("");
  };

  const handleFileChange = (file: File | null) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("File harus berupa gambar.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 5 MB.");
      return;
    }

    setError("");

    setSelectedFile(file);

    const reader = new FileReader();

    reader.onload = () => {
      setPreviewImage(String(reader.result));
    };

    reader.readAsDataURL(file);
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!selectedFile) return existingImage;

    const extension = selectedFile.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `agendas/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("content-images")
      .upload(filePath, selectedFile, {
        cacheControl: "3600",
        upsert: false,
        contentType: selectedFile.type,
      });

    if (uploadError) {
      console.error("Gagal mengunggah poster:", uploadError);
      throw new Error("Gagal mengunggah poster agenda.");
    }

    const { data } = supabase.storage
      .from("content-images")
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.title.trim() || !form.description.trim()) {
      setError("Judul dan deskripsi agenda wajib diisi.");
      return;
    }

    if (!form.event_date || !form.location.trim()) {
      setError("Tanggal dan lokasi agenda wajib diisi.");
      return;
    }

    const quota = Number(form.quota);

    if (!Number.isInteger(quota) || quota < 0) {
      setError("Kuota harus berupa angka nol atau lebih.");
      return;
    }

    if (
      form.start_time &&
      form.end_time &&
      form.end_time <= form.start_time
    ) {
      setError("Waktu selesai harus lebih besar dari waktu mulai.");
      return;
    }

    setSaving(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Sesi admin tidak ditemukan. Silakan login kembali.");
      }

      const imageUrl = await uploadImage();

      const payload = {
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        event_date: form.event_date,
        start_time: form.start_time || null,
        end_time: form.end_time || null,
        location: form.location.trim(),
        image_url: imageUrl,
        quota,
        status: form.status,
      };

      if (editingId) {
        const { error: updateError } = await supabase
          .from("agendas")
          .update({
            ...payload,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingId);

        if (updateError) throw updateError;

        setSuccess("Agenda berhasil diperbarui.");
      } else {
        const { error: insertError } = await supabase
          .from("agendas")
          .insert({
            ...payload,
            created_by: user.id,
          });

        if (insertError) throw insertError;

        setSuccess("Agenda berhasil ditambahkan.");
      }

      setModalOpen(false);
      setSelectedFile(null);
      setPreviewImage("");

      await loadAgendas();
    } catch (err) {
      console.error("Gagal menyimpan agenda:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan agenda."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (agenda: Agenda) => {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus agenda "${agenda.title}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    const { error: deleteError } = await supabase
      .from("agendas")
      .delete()
      .eq("id", agenda.id);

    if (deleteError) {
      console.error("Gagal menghapus agenda:", deleteError);
      setError("Agenda gagal dihapus. Silakan coba kembali.");
      return;
    }

    setAgendas((previous) =>
      previous.filter((item) => item.id !== agenda.id)
    );

    setSuccess("Agenda berhasil dihapus.");
  };

  const toggleStatus = async (agenda: Agenda) => {
    const newStatus =
      agenda.status === "Dipublikasikan" ? "Draft" : "Dipublikasikan";

    const { error: updateError } = await supabase
      .from("agendas")
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", agenda.id);

    if (updateError) {
      console.error("Gagal mengubah status:", updateError);
      setError("Status agenda gagal diperbarui.");
      return;
    }

    setAgendas((previous) =>
      previous.map((item) =>
        item.id === agenda.id ? { ...item, status: newStatus } : item
      )
    );

    setSuccess(`Agenda berhasil diubah menjadi ${newStatus}.`);
  };

  return (
    <main className="min-h-screen bg-[#f4f6f3]">
      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-[#e5e8e2] bg-white">
        <div className="flex min-h-[76px] items-center justify-between gap-4 px-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#929b94]">
              Administrator Panel
            </p>
            <h1 className="mt-1 text-xl font-bold text-[#153f32] sm:text-2xl">
              Kelola Agenda
            </h1>
          </div>

          <Link
            href="/admin/dashboard"
            className="rounded-lg border border-[#e5e8e2] px-4 py-2.5 text-sm font-semibold text-[#153f32] transition hover:bg-[#f4f6f3]"
          >
            ← Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-7 px-5 py-8 sm:px-8">
        {/* PAGE INTRO */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[#b18b3e]">
              Manajemen Konten
            </p>

            <h2 className="mt-2 text-2xl font-bold text-[#153f32] sm:text-3xl">
              Agenda Yayasan
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-7 text-[#6b756f]">
              Kelola jadwal acara, kegiatan, dan agenda Yayasan Cakrawala
              Garda Indonesia.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1e5847]"
          >
            <span className="text-lg">+</span>
            Tambah Agenda
          </button>
        </section>

        {/* NOTIFICATIONS */}
        {error && !modalOpen && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-green-200 bg-green-50 px-5 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* STATISTICS */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-sm">
            <p className="text-sm text-[#7b867e]">Total Agenda</p>
            <p className="mt-3 text-3xl font-bold text-[#153f32]">
              {agendas.length}
            </p>
            <p className="mt-1 text-xs text-[#929b94]">Seluruh agenda</p>
          </div>

          <div className="rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-sm">
            <p className="text-sm text-[#7b867e]">Dipublikasikan</p>
            <p className="mt-3 text-3xl font-bold text-green-700">
              {publishedCount}
            </p>
            <p className="mt-1 text-xs text-[#929b94]">Agenda aktif di website</p>
          </div>

          <div className="rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-sm">
            <p className="text-sm text-[#7b867e]">Draft</p>
            <p className="mt-3 text-3xl font-bold text-amber-600">
              {draftCount}
            </p>
            <p className="mt-1 text-xs text-[#929b94]">Belum dipublikasikan</p>
          </div>
        </section>

        {/* FILTER */}
        <section className="rounded-2xl border border-[#e8ebe6] bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-[1fr_220px_180px]">
            <div>
              <label className="mb-2 block text-xs font-semibold text-[#6b756f]">
                Cari Agenda
              </label>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari judul, lokasi, atau deskripsi..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#6b756f]">
                Kategori
              </label>
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className={inputClass}
              >
                <option>Semua Kategori</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#6b756f]">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className={inputClass}
              >
                <option>Semua Status</option>
                <option>Draft</option>
                <option>Dipublikasikan</option>
              </select>
            </div>
          </div>
        </section>

        {/* AGENDA LIST */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-[#153f32]">
                Daftar Agenda
              </h3>
              <p className="mt-1 text-sm text-[#929b94]">
                Menampilkan {filteredAgendas.length} agenda
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadAgendas()}
              className="rounded-lg border border-[#e5e8e2] bg-white px-4 py-2 text-sm font-semibold text-[#153f32] transition hover:bg-[#f4f6f3]"
            >
              ↻ Refresh
            </button>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-[#e8ebe6] bg-white p-12 text-center text-sm text-[#7b867e]">
              Memuat data agenda...
            </div>
          ) : filteredAgendas.length === 0 ? (
            <div className="rounded-2xl border border-[#e8ebe6] bg-white px-5 py-14 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#edf3ef] text-3xl text-[#153f32]">
                ▤
              </div>

              <h3 className="mt-4 font-bold text-[#153f32]">
                Belum Ada Agenda
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#8b968e]">
                Agenda yang ditambahkan akan muncul di bagian ini.
              </p>

              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 rounded-lg bg-[#153f32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1e5847]"
              >
                Tambah Agenda Pertama
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredAgendas.map((agenda) => (
                <article
                  key={agenda.id}
                  className="overflow-hidden rounded-2xl border border-[#e8ebe6] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="relative aspect-[16/9] bg-[#edf1eb]">
                    {agenda.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={agenda.image_url}
                        alt={agenda.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-[#929b94]">
                        <span className="text-4xl">▧</span>
                        <span className="mt-2 text-xs">Belum ada poster</span>
                      </div>
                    )}

                    <span
                      className={`absolute right-3 top-3 rounded-full px-3 py-1.5 text-[10px] font-bold ${
                        agenda.status === "Dipublikasikan"
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {agenda.status}
                    </span>
                  </div>

                  <div className="space-y-4 p-5">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#b18b3e]">
                        {agenda.category}
                      </p>

                      <h4 className="mt-2 line-clamp-2 text-lg font-bold text-[#153f32]">
                        {agenda.title}
                      </h4>

                      <p className="mt-2 line-clamp-2 text-xs leading-6 text-[#7b867e]">
                        {agenda.description}
                      </p>
                    </div>

                    <div className="space-y-2 border-t border-[#edf0eb] pt-4 text-xs text-[#6b756f]">
                      <p>◷ {formatDate(agenda.event_date)}</p>
                      <p>
                        ◴ {formatTime(agenda.start_time) || "Waktu belum ditentukan"}
                        {agenda.end_time
                          ? ` - ${formatTime(agenda.end_time)}`
                          : ""}
                      </p>
                      <p className="line-clamp-1">⌖ {agenda.location}</p>
                      <p>♙ Kuota: {agenda.quota === 0 ? "Tidak dibatasi" : `${agenda.quota} peserta`}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 border-t border-[#edf0eb] pt-4">
                      <button
                        type="button"
                        onClick={() => openEditModal(agenda)}
                        className="rounded-lg border border-[#153f32] px-3 py-2.5 text-xs font-semibold text-[#153f32] transition hover:bg-[#edf3ef]"
                      >
                        ✎ Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => void toggleStatus(agenda)}
                        className="rounded-lg bg-[#153f32] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1e5847]"
                      >
                        {agenda.status === "Draft" ? "Publikasikan" : "Jadikan Draft"}
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleDelete(agenda)}
                        className="col-span-2 rounded-lg border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Hapus Agenda
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm sm:items-center">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e8ebe6] px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-[#153f32]">
                  {editingId ? "Edit Agenda" : "Tambah Agenda"}
                </h2>
                <p className="mt-1 text-xs text-[#929b94]">
                  Lengkapi informasi agenda yayasan.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-[#7b867e] transition hover:bg-[#f4f6f3]"
                aria-label="Tutup"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* POSTER */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Poster / Foto Agenda
                </label>

                {previewImage && (
                  <div className="mb-3 overflow-hidden rounded-xl border border-[#e5e8e2]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewImage}
                      alt="Preview poster agenda"
                      className="max-h-64 w-full object-contain"
                    />
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(event) =>
                    handleFileChange(event.target.files?.[0] || null)
                  }
                  className="w-full rounded-xl border border-dashed border-[#cbd5cc] bg-[#f7f7f2] p-4 text-sm text-[#6b756f] file:mr-4 file:rounded-lg file:border-0 file:bg-[#153f32] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white"
                />

                <p className="mt-2 text-xs text-[#929b94]">
                  Format gambar JPG, PNG, atau WebP. Maksimal 5 MB.
                </p>
              </div>

              {/* TITLE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Judul Agenda *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  placeholder="Contoh: Pelatihan Kewirausahaan UMKM"
                  className={inputClass}
                />
              </div>

              {/* CATEGORY */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Kategori Agenda *
                </label>
                <select
                  value={form.category}
                  onChange={(event) =>
                    setForm({ ...form, category: event.target.value })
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

              {/* DESCRIPTION */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Deskripsi Agenda *
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Jelaskan informasi dan tujuan agenda..."
                  className={inputClass}
                />
              </div>

              {/* DATE AND TIME */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                    Tanggal *
                  </label>
                  <input
                    required
                    type="date"
                    value={form.event_date}
                    onChange={(event) =>
                      setForm({ ...form, event_date: event.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                    Waktu Mulai
                  </label>
                  <input
                    type="time"
                    value={form.start_time}
                    onChange={(event) =>
                      setForm({ ...form, start_time: event.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                    Waktu Selesai
                  </label>
                  <input
                    type="time"
                    value={form.end_time}
                    onChange={(event) =>
                      setForm({ ...form, end_time: event.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {/* LOCATION */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Lokasi *
                </label>
                <input
                  required
                  value={form.location}
                  onChange={(event) =>
                    setForm({ ...form, location: event.target.value })
                  }
                  placeholder="Contoh: Palmerah, Jakarta Barat"
                  className={inputClass}
                />
              </div>

              {/* QUOTA */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Kuota Peserta
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.quota}
                  onChange={(event) =>
                    setForm({ ...form, quota: event.target.value })
                  }
                  className={inputClass}
                />
                <p className="mt-1 text-xs text-[#929b94]">
                  Isi 0 jika kuota tidak dibatasi.
                </p>
              </div>

              {/* STATUS */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Status Publikasi
                </label>
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      status: event.target.value as AgendaForm["status"],
                    })
                  }
                  className={inputClass}
                >
                  <option value="Draft">Draft</option>
                  <option value="Dipublikasikan">Dipublikasikan</option>
                </select>
              </div>

              {/* ACTIONS */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#e8ebe6] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-[#e5e8e2] px-5 py-3 text-sm font-semibold text-[#6b756f] transition hover:bg-[#f4f6f3]"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#153f32] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#1e5847] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Menyimpan..."
                    : editingId
                      ? "Simpan Perubahan"
                      : "Simpan Agenda"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
