
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import * as XLSX from "xlsx";
import {
  ArrowLeft,
  Search,
  RefreshCw,
  Users,
  FileText,
  Download,
  CheckCircle2,
  XCircle,
  Clock3,
  MapPin,
  GraduationCap,
  Building2,
  HeartPulse,
  LoaderCircle,
  Store,
  BriefcaseBusiness,
  Package,
  CalendarDays,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type RegistrationStatus = "pending" | "approved" | "rejected";

type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  avatar_url: string | null;
  occupation: string | null;
  birth_date: string | null;
  education: string | null;
  institution: string | null;
};

type Registration = {
  id: string;
  agenda_id: string;
  user_id: string | null;
  full_name: string;
  email: string;
  phone: string;
  institution: string | null;
  participant_category: string;
  address: string | null;
  education: string | null;
  medical_history: string | null;
  cv_path: string | null;
  registration_type: string;
  business_name: string | null;
  business_type: string | null;
  business_products: string | null;
  business_duration: string | null;
  business_description: string | null;
  business_nib: string | null;
  status: RegistrationStatus;
  admin_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  agenda: {
    title: string;
    event_date: string;
    category: string;
  } | null;
  profile?: Profile | null;
};

const statusLabels: Record<RegistrationStatus, string> = {
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
};

const statusStyles: Record<RegistrationStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

function formatDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return "-";

  return new Date(year, month - 1, day).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function hasCV(path: string | null) {
  return Boolean(path && path.trim() && path.trim() !== "-");
}

// Hanya dua kategori agenda ini yang menggunakan data terbaru profil anggota.
function shouldUseMemberProfile(category?: string | null) {
  if (!category) return false;

  const normalized = category.trim().toLowerCase();

  return (
    normalized === "sosial dan kemasyarakatan" ||
    normalized === "relawan dan tanggap bencana"
  );
}

// Kategori yang tidak memerlukan riwayat penyakit.
function shouldShowMedicalHistory(category?: string | null) {
  if (!category) return false;

  const normalized = category.trim().toLowerCase();

  if (
    normalized === "sosial dan kemasyarakatan" ||
    normalized === "relawan dan tanggap bencana" ||
    normalized === "pendidikan dan pelatihan kerja" ||
    normalized.includes("seminar") ||
    normalized.includes("pelatihan")
  ) {
    return false;
  }

  return true;
}

export default function AdminAgendaParticipantsPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const supabase = useMemo(() => createClient(), []);

  const fetchRegistrations = useCallback(
    async (showLoading = true) => {
      if (showLoading) {
        setLoading(true);
      }

      setError("");

      try {
        const { data, error: fetchError } = await supabase
          .from("agenda_registrations")
          .select(`
            id,
            agenda_id,
            user_id,
            full_name,
            email,
            phone,
            institution,
            participant_category,
            address,
            education,
            medical_history,
            cv_path,
            registration_type,
            business_name,
            business_type,
            business_products,
            business_duration,
            business_description,
            business_nib,
            status,
            admin_notes,
            reviewed_by,
            reviewed_at,
            created_at,
            agenda:agendas (
              title,
              event_date,
              category
            )
          `)
          .order("created_at", { ascending: false });

        if (fetchError) {
          throw fetchError;
        }

        const rows = (data ?? []) as unknown as Registration[];

        // Ambil ID akun anggota yang terhubung dengan pendaftaran.
        const userIds = [
          ...new Set(
            rows
              .map((item) => item.user_id)
              .filter((id): id is string => Boolean(id))
          ),
        ];

        const profilesMap = new Map<string, Profile>();

        // Ambil profil anggota untuk kebutuhan dua kategori yang ditentukan.
        if (userIds.length > 0) {
          const { data: profiles, error: profileError } = await supabase
            .from("profiles")
            .select(`
              id,
              full_name,
              phone,
              address,
              avatar_url,
              occupation,
              birth_date,
              education,
              institution
            `)
            .in("id", userIds);

          if (profileError) {
            console.error("Gagal mengambil profil anggota:", profileError);

            throw new Error(
              "Data profil anggota belum dapat dimuat. Periksa izin akses tabel profiles."
            );
          }

          (profiles ?? []).forEach((profile) => {
            profilesMap.set(profile.id, profile as Profile);
          });
        }

        // Data profil hanya diterapkan untuk Sosial dan Kemasyarakatan
        // serta Relawan dan Tanggap Bencana.
        const updatedRows: Registration[] = rows.map((item) => {
          const useProfile = shouldUseMemberProfile(item.agenda?.category);

          const profile =
            useProfile && item.user_id
              ? profilesMap.get(item.user_id) ?? null
              : null;

          if (!profile) {
            return {
              ...item,
              profile: null,
            };
          }

          return {
            ...item,
            profile,

            full_name: profile.full_name?.trim() || item.full_name,
            phone: profile.phone?.trim() || item.phone,
            address: profile.address?.trim() || item.address,
            education: profile.education?.trim() || item.education,
            institution: profile.institution?.trim() || item.institution,
          };
        });

        setRegistrations(updatedRows);

        // Pertahankan catatan yang sedang diketik admin.
        setNotes((current) => {
          const updatedNotes = { ...current };

          updatedRows.forEach((item) => {
            if (!(item.id in updatedNotes)) {
              updatedNotes[item.id] = item.admin_notes ?? "";
            }
          });

          return updatedNotes;
        });
      } catch (fetchError) {
        console.error("Gagal mengambil data peserta agenda:", fetchError);

        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Data peserta belum dapat dimuat. Periksa koneksi atau izin akses admin."
        );

        setRegistrations([]);
      } finally {
        if (showLoading) {
          setLoading(false);
        }
      }
    },
    [supabase]
  );

  // Muat data pertama kali.
  useEffect(() => {
    void fetchRegistrations();
  }, [fetchRegistrations]);

  // REALTIME: pantau perubahan profil anggota.
  useEffect(() => {
    const channel = supabase
      .channel("admin-agenda-profiles-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "profiles",
        },
        () => {
          void fetchRegistrations(false);
        }
      )
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR") {
          console.error("Realtime profil anggota gagal terhubung.");
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, fetchRegistrations]);

  // PERBARUI STATUS DAN KIRIM EMAIL PEMBERITAHUAN.
  async function updateRegistration(
    registration: Registration,
    nextStatus: RegistrationStatus
  ) {
    setUpdatingId(registration.id);
    setMessage("");
    setError("");

    const adminNotes = notes[registration.id]?.trim() || null;

    try {
      const response = await fetch(
        "/api/admin/agenda/registration-status",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            registrationId: registration.id,
            status: nextStatus,
            adminNotes,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Status pendaftaran gagal diperbarui."
        );
      }

      const reviewedAt = new Date().toISOString();

      setRegistrations((current) =>
        current.map((item) =>
          item.id === registration.id
            ? {
                ...item,
                status: nextStatus,
                admin_notes: adminNotes,
                reviewed_at: reviewedAt,
              }
            : item
        )
      );

      if (
        (nextStatus === "approved" || nextStatus === "rejected") &&
        registration.status !== nextStatus
      ) {
        if (result.emailSent) {
          setMessage(
            `Status ${registration.full_name} berhasil diubah menjadi ${statusLabels[nextStatus]}. Email pemberitahuan berhasil dikirim.`
          );
        } else {
          setMessage(
            `Status ${registration.full_name} berhasil diubah menjadi ${statusLabels[nextStatus]}, tetapi email belum berhasil dikirim: ${result.emailError || "Periksa konfigurasi Resend."}`
          );
        }
      } else {
        setMessage(
          `Status pendaftaran ${registration.full_name} berhasil diperbarui.`
        );
      }
    } catch (error) {
      console.error("Gagal memperbarui pendaftaran:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memperbarui pendaftaran."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  // UNDUH CV PESERTA.
  async function downloadCV(registration: Registration) {
    if (!hasCV(registration.cv_path)) {
      setError("Peserta ini belum mengunggah CV.");
      return;
    }

    setDownloadingId(registration.id);
    setError("");

    try {
      const { data, error: signedUrlError } = await supabase.storage
        .from("agenda-cvs")
        .createSignedUrl(registration.cv_path!, 60, {
          download: true,
        });

      if (signedUrlError || !data?.signedUrl) {
        console.error("Gagal membuat tautan CV:", signedUrlError);
        throw new Error("CV tidak dapat diakses. Periksa izin Storage admin.");
      }

      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    } catch (downloadError) {
      console.error("Gagal mengunduh CV:", downloadError);

      setError(
        downloadError instanceof Error
          ? downloadError.message
          : "Terjadi kesalahan saat mengunduh CV."
      );
    } finally {
      setDownloadingId(null);
    }
  }

  // PENCARIAN DAN FILTER PESERTA.
  const filteredRegistrations = registrations.filter((item) => {
    const keyword = search.trim().toLowerCase();

    const searchableValues = [
      item.full_name,
      item.email,
      item.phone,
      item.address ?? "",
      item.institution ?? "",
      item.agenda?.title ?? "",
      item.agenda?.category ?? "",
      item.business_name ?? "",
      item.business_type ?? "",
      item.business_products ?? "",
      item.business_nib ?? "",
    ];

    const matchesSearch =
      !keyword ||
      searchableValues.some((value) =>
        value.toLowerCase().includes(keyword)
      );

    const matchesStatus =
      filterStatus === "all" || item.status === filterStatus;

    const matchesCategory =
      filterCategory === "all" ||
      item.participant_category === filterCategory;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  // EKSPOR DATA PESERTA KE EXCEL.
  function exportToExcel() {
    if (filteredRegistrations.length === 0) return;

    const exportData = filteredRegistrations.map((item, index) => {
      const showMedicalHistory = shouldShowMedicalHistory(
        item.agenda?.category
      );

      return {
        No: index + 1,
        "Nama Peserta": item.full_name,
        Email: item.email,
        "Nomor Telepon": item.phone,
        "Kategori Peserta": item.participant_category ?? "-",
        "Jenis Pendaftaran":
          item.registration_type === "umkm" ? "UMKM" : "Reguler",
        "Nama Agenda": item.agenda?.title ?? "-",
        "Kategori Agenda": item.agenda?.category ?? "-",
        "Tanggal Agenda": item.agenda?.event_date
          ? formatDate(item.agenda.event_date)
          : "-",
        "Tanggal Pendaftaran": item.created_at
          ? formatDateTime(item.created_at)
          : "-",
        Alamat: item.address ?? "-",
        "Instansi / Organisasi": item.institution ?? "-",
        "Pendidikan Terakhir": item.education ?? "-",
        ...(showMedicalHistory
          ? { "Riwayat Kesehatan": item.medical_history ?? "-" }
          : {}),
        "Nama Usaha": item.business_name ?? "-",
        "Jenis Usaha": item.business_type ?? "-",
        "Produk / Jasa": item.business_products ?? "-",
        "Lama Usaha": item.business_duration ?? "-",
        "Deskripsi Usaha": item.business_description ?? "-",
        NIB: item.business_nib ?? "-",
        Status: statusLabels[item.status],
        "Catatan Admin": item.admin_notes ?? "-",
        "Tanggal Ditinjau": item.reviewed_at
          ? formatDateTime(item.reviewed_at)
          : "-",
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);

    worksheet["!cols"] = [
      { wch: 6 },
      { wch: 25 },
      { wch: 30 },
      { wch: 18 },
      { wch: 22 },
      { wch: 18 },
      { wch: 30 },
      { wch: 30 },
      { wch: 20 },
      { wch: 24 },
      { wch: 35 },
      { wch: 25 },
      { wch: 22 },
      { wch: 30 },
      { wch: 25 },
      { wch: 25 },
      { wch: 25 },
      { wch: 20 },
      { wch: 40 },
      { wch: 20 },
      { wch: 18 },
      { wch: 35 },
      { wch: 24 },
    ];

    worksheet["!autofilter"] = {
      ref: XLSX.utils.encode_range(
        XLSX.utils.decode_range(worksheet["!ref"] ?? "A1")
      ),
    };

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Data Peserta"
    );

    const tanggal = new Date().toISOString().slice(0, 10);

    XLSX.writeFile(
      workbook,
      `data-peserta-agenda-${tanggal}.xlsx`
    );
  }

  const pendingCount = registrations.filter(
    (item) => item.status === "pending"
  ).length;

  const approvedCount = registrations.filter(
    (item) => item.status === "approved"
  ).length;

  const rejectedCount = registrations.filter(
    (item) => item.status === "rejected"
  ).length;

  const umkmCount = registrations.filter(
    (item) => item.registration_type === "umkm"
  ).length;

  return (
    <main className="min-h-screen bg-[#f7f7f2] px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/admin/agenda"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#153f32] transition hover:text-[#b18b43]"
        >
          <ArrowLeft size={17} />
          Kembali ke Kelola Agenda
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b18b43]">
              Administrasi Agenda
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#153f32]">
              Peserta Agenda
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b756f]">
              Kelola pendaftaran peserta, periksa kelengkapan data,
              tinjau CV, informasi usaha UMKM, dan tentukan status
              pendaftaran.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={exportToExcel}
              disabled={loading || filteredRegistrations.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#153f32] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={16} />
              Ekspor Excel
            </button>

            <button
              type="button"
              onClick={() => void fetchRegistrations()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dce3dd] bg-white px-4 py-3 text-sm font-semibold text-[#153f32] transition hover:bg-[#edf3ef] disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Muat Ulang
            </button>
          </div>
        </div>

        {/* RINGKASAN */}
        <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <div className="rounded-2xl border border-[#e5e9e4] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#6b756f]">Total Pendaftar</p>
              <Users className="text-[#153f32]" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-[#153f32]">
              {registrations.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e5e9e4] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#6b756f]">Menunggu</p>
              <Clock3 className="text-amber-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-amber-700">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e5e9e4] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#6b756f]">Disetujui</p>
              <CheckCircle2 className="text-green-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-green-700">
              {approvedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e5e9e4] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#6b756f]">Ditolak</p>
              <XCircle className="text-red-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-red-700">
              {rejectedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e5e9e4] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#6b756f]">Pelaku UMKM</p>
              <Store className="text-[#b18b43]" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-[#153f32]">
              {umkmCount}
            </p>
          </div>
        </div>

        {message && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
          >
            {message}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* PENCARIAN DAN FILTER */}
        <div className="mb-6 grid gap-3 rounded-2xl border border-[#e5e9e4] bg-white p-4 shadow-sm md:grid-cols-[1fr_190px_210px]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#929b94]"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama, email, usaha, atau agenda..."
              className="w-full rounded-xl border border-[#dce3dd] bg-white py-3 pl-11 pr-4 text-sm text-[#26332e] outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(event) => setFilterStatus(event.target.value)}
            className="w-full rounded-xl border border-[#dce3dd] bg-white px-4 py-3 text-sm text-[#26332e] outline-none focus:border-[#153f32]"
          >
            <option value="all">Semua Status</option>
            <option value="pending">Menunggu</option>
            <option value="approved">Disetujui</option>
            <option value="rejected">Ditolak</option>
          </select>

          <select
            value={filterCategory}
            onChange={(event) => setFilterCategory(event.target.value)}
            className="w-full rounded-xl border border-[#dce3dd] bg-white px-4 py-3 text-sm text-[#26332e] outline-none focus:border-[#153f32]"
          >
            <option value="all">Semua Kategori</option>
            <option value="Umum">Umum</option>
            <option value="Anggota Yayasan">Anggota Yayasan</option>
            <option value="Relawan">Relawan</option>
            <option value="Mitra/Undangan">Mitra/Undangan</option>
            <option value="Media">Media</option>
            <option value="Pelaku UMKM">Pelaku UMKM</option>
          </select>
        </div>

        {/* DAFTAR PESERTA */}
        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-[#e5e9e4] bg-white">
            <LoaderCircle
              size={30}
              className="animate-spin text-[#153f32]"
            />
            <p className="mt-3 text-sm text-[#6b756f]">
              Memuat data peserta...
            </p>
          </div>
        ) : filteredRegistrations.length === 0 ? (
          <div className="rounded-2xl border border-[#e5e9e4] bg-white px-5 py-16 text-center">
            <Users size={38} className="mx-auto text-[#aab4ac]" />
            <h2 className="mt-4 font-bold text-[#153f32]">
              Belum Ada Data Peserta
            </h2>
            <p className="mt-2 text-sm text-[#6b756f]">
              {registrations.length === 0
                ? "Pendaftaran peserta agenda akan muncul di halaman ini."
                : "Tidak ada peserta yang sesuai dengan pencarian atau filter."}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredRegistrations.map((item) => {
              const isUmkm = item.registration_type === "umkm";
              const showMedicalHistory = shouldShowMedicalHistory(
                item.agenda?.category
              );

              return (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-[#e5e9e4] bg-white shadow-sm"
                >
                  {/* IDENTITAS PESERTA */}
                  <div className="flex flex-col justify-between gap-4 border-b border-[#edf0e9] p-5 sm:flex-row sm:items-start sm:p-6">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[item.status]}`}
                        >
                          {statusLabels[item.status]}
                        </span>

                        <span className="inline-flex rounded-full bg-[#edf3ef] px-3 py-1 text-xs font-semibold text-[#153f32]">
                          {item.participant_category}
                        </span>

                        {isUmkm && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                            <Store size={13} />
                            Pendaftaran UMKM
                          </span>
                        )}

                        {item.user_id && (
                          <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                            Anggota Terdaftar
                          </span>
                        )}
                      </div>

                      <h2 className="mt-3 text-xl font-bold text-[#153f32]">
                        {item.full_name}
                      </h2>

                      <p className="mt-1 break-all text-sm text-[#6b756f]">
                        {item.email}
                      </p>

                      <p className="mt-1 text-sm text-[#6b756f]">
                        {item.phone}
                      </p>
                    </div>

                    <div className="shrink-0 text-left sm:text-right">
                      <p className="text-xs text-[#929b94]">
                        Tanggal Pendaftaran
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#34433a]">
                        {formatDateTime(item.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_300px]">
                    <div className="space-y-5">
                      {/* INFORMASI AGENDA */}
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#929b94]">
                          Agenda yang Diikuti
                        </p>
                        <p className="font-semibold text-[#26332e]">
                          {item.agenda?.title ?? "Agenda tidak ditemukan"}
                        </p>

                        {item.agenda?.category && (
                          <p className="mt-1 text-sm text-[#6b756f]">
                            Kategori: {item.agenda.category}
                          </p>
                        )}

                        {item.agenda?.event_date && (
                          <p className="mt-1 flex items-center gap-2 text-sm text-[#6b756f]">
                            <CalendarDays size={15} />
                            {formatDate(item.agenda.event_date)}
                          </p>
                        )}
                      </div>

                      {/* INFORMASI KHUSUS UMKM */}
                      {isUmkm ? (
                        <div className="rounded-2xl border border-[#eadfca] bg-[#fffaf0] p-5">
                          <div className="flex items-center gap-3 border-b border-[#eadfca] pb-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f2e6ca] text-[#8a6a2e]">
                              <Store size={21} />
                            </div>
                            <div>
                              <h3 className="font-bold text-[#153f32]">
                                Informasi Usaha UMKM
                              </h3>
                              <p className="text-xs text-[#8a7651]">
                                Data usaha yang didaftarkan
                              </p>
                            </div>
                          </div>

                          <div className="mt-5 space-y-5">
                            <div>
                              <p className="text-xs text-[#92907f]">
                                Nama Usaha
                              </p>
                              <p className="mt-1 text-base font-bold text-[#34433a]">
                                {item.business_name || item.institution || "-"}
                              </p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                              <div className="flex gap-3">
                                <BriefcaseBusiness
                                  size={19}
                                  className="mt-0.5 shrink-0 text-[#b18b43]"
                                />
                                <div>
                                  <p className="text-xs text-[#92907f]">
                                    Jenis Usaha
                                  </p>
                                  <p className="mt-1 text-sm font-medium text-[#34433a]">
                                    {item.business_type || "-"}
                                  </p>
                                </div>
                              </div>

                              <div className="flex gap-3">
                                <Clock3
                                  size={19}
                                  className="mt-0.5 shrink-0 text-[#b18b43]"
                                />
                                <div>
                                  <p className="text-xs text-[#92907f]">
                                    Lama Usaha
                                  </p>
                                  <p className="mt-1 text-sm font-medium text-[#34433a]">
                                    {item.business_duration || "-"}
                                  </p>
                                </div>
                              </div>

                              <div className="flex gap-3 sm:col-span-2">
                                <MapPin
                                  size={19}
                                  className="mt-0.5 shrink-0 text-[#b18b43]"
                                />
                                <div>
                                  <p className="text-xs text-[#92907f]">
                                    Alamat Usaha
                                  </p>
                                  <p className="mt-1 whitespace-pre-line text-sm leading-6 text-[#34433a]">
                                    {item.address || "-"}
                                  </p>
                                </div>
                              </div>

                              <div className="flex gap-3 sm:col-span-2">
                                <Package
                                  size={19}
                                  className="mt-0.5 shrink-0 text-[#b18b43]"
                                />
                                <div>
                                  <p className="text-xs text-[#92907f]">
                                    Produk / Jasa yang Ditawarkan
                                  </p>
                                  <p className="mt-1 whitespace-pre-line text-sm leading-6 text-[#34433a]">
                                    {item.business_products || "-"}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {item.business_description && (
                              <div className="border-t border-[#eadfca] pt-4">
                                <p className="text-xs text-[#92907f]">
                                  Deskripsi Usaha
                                </p>
                                <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#5d5140]">
                                  {item.business_description}
                                </p>
                              </div>
                            )}

                            <div className="border-t border-[#eadfca] pt-4">
                              <p className="text-xs text-[#92907f]">
                                Nomor Induk Berusaha (NIB)
                              </p>
                              <p className="mt-1 text-sm font-medium text-[#34433a]">
                                {item.business_nib || "Tidak dicantumkan"}
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <>
                          {/* INFORMASI PESERTA NON-UMKM */}
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div className="flex gap-3">
                              <MapPin
                                size={19}
                                className="mt-0.5 shrink-0 text-[#b18b43]"
                              />
                              <div className="min-w-0">
                                <p className="text-xs text-[#929b94]">
                                  Alamat Lengkap
                                </p>
                                <p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-[#34433a]">
                                  {item.address || "-"}
                                </p>
                              </div>
                            </div>

                            <div className="flex gap-3">
                              <GraduationCap
                                size={19}
                                className="mt-0.5 shrink-0 text-[#b18b43]"
                              />
                              <div>
                                <p className="text-xs text-[#929b94]">
                                  Pendidikan Terakhir
                                </p>
                                <p className="mt-1 text-sm text-[#34433a]">
                                  {item.education || "-"}
                                </p>
                              </div>
                            </div>

                            <div className="flex gap-3">
                              <Building2
                                size={19}
                                className="mt-0.5 shrink-0 text-[#b18b43]"
                              />
                              <div className="min-w-0">
                                <p className="text-xs text-[#929b94]">
                                  Instansi / Organisasi
                                </p>
                                <p className="mt-1 break-words text-sm text-[#34433a]">
                                  {item.institution || "-"}
                                </p>
                              </div>
                            </div>

                            <div className="flex gap-3">
                              <FileText
                                size={19}
                                className="mt-0.5 shrink-0 text-[#b18b43]"
                              />
                              <div>
                                <p className="text-xs text-[#929b94]">
                                  Curriculum Vitae
                                </p>
                                {hasCV(item.cv_path) ? (
                                  <button
                                    type="button"
                                    onClick={() => void downloadCV(item)}
                                    disabled={downloadingId === item.id}
                                    className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-[#153f32] hover:text-[#b18b43] disabled:opacity-50"
                                  >
                                    {downloadingId === item.id ? (
                                      <LoaderCircle
                                        size={15}
                                        className="animate-spin"
                                      />
                                    ) : (
                                      <Download size={15} />
                                    )}
                                    Unduh CV
                                  </button>
                                ) : (
                                  <p className="mt-1 text-sm text-[#929b94]">
                                    Tidak ada CV
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* RIWAYAT KESEHATAN */}
                          {showMedicalHistory && (
                            <div className="rounded-xl bg-[#fffaf0] p-4">
                              <div className="flex gap-3">
                                <HeartPulse
                                  size={19}
                                  className="mt-0.5 shrink-0 text-[#b18b43]"
                                />
                                <div>
                                  <p className="text-xs font-semibold text-[#8a6a2e]">
                                    Riwayat Penyakit / Kondisi Kesehatan
                                  </p>
                                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[#5d5140]">
                                    {item.medical_history || "-"}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      {/* INFORMASI TAMBAHAN PROFIL ANGGOTA */}
                      {item.profile && (
                        <div className="rounded-xl border border-[#dce8e0] bg-[#f5faf6] p-4">
                          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#153f32]">
                            Data Profil Anggota
                          </p>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <p className="text-xs text-[#929b94]">
                                Pekerjaan
                              </p>
                              <p className="mt-1 text-sm font-medium text-[#34433a]">
                                {item.profile.occupation || "Belum diisi"}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-[#929b94]">
                                Tanggal Lahir
                              </p>
                              <p className="mt-1 text-sm font-medium text-[#34433a]">
                                {item.profile.birth_date
                                  ? formatDate(item.profile.birth_date)
                                  : "Belum diisi"}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* TINJAU PENDAFTARAN */}
                    <div className="rounded-xl border border-[#e5e9e4] bg-[#fafbf8] p-4 sm:p-5">
                      <h3 className="font-bold text-[#153f32]">
                        Tinjau Pendaftaran
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-[#89938c]">
                        Tambahkan catatan dan tentukan keputusan pendaftaran.
                      </p>

                      <label
                        htmlFor={`notes-${item.id}`}
                        className="mb-2 mt-5 block text-xs font-semibold text-[#34433a]"
                      >
                        Catatan Admin
                      </label>

                      <textarea
                        id={`notes-${item.id}`}
                        rows={4}
                        value={notes[item.id] ?? ""}
                        onChange={(event) =>
                          setNotes((current) => ({
                            ...current,
                            [item.id]: event.target.value,
                          }))
                        }
                        placeholder="Tulis catatan untuk pendaftar..."
                        disabled={updatingId === item.id}
                        className="w-full resize-y rounded-xl border border-[#dce3dd] bg-white px-3 py-3 text-sm text-[#26332e] outline-none focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10 disabled:opacity-60"
                      />

                      <div className="mt-4 grid grid-cols-1 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void updateRegistration(item, "approved")
                          }
                          disabled={updatingId === item.id}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#153f32] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:opacity-50"
                        >
                          {updatingId === item.id ? (
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <CheckCircle2 size={16} />
                          )}
                          Setujui Peserta
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void updateRegistration(item, "rejected")
                          }
                          disabled={updatingId === item.id}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          <XCircle size={16} />
                          Tolak Pendaftaran
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void updateRegistration(item, "pending")
                          }
                          disabled={updatingId === item.id}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dce3dd] bg-white px-4 py-3 text-sm font-semibold text-[#536158] transition hover:bg-[#edf3ef] disabled:opacity-50"
                        >
                          <Clock3 size={16} />
                          Kembalikan ke Menunggu
                        </button>
                      </div>

                      {item.reviewed_at && (
                        <p className="mt-4 text-xs leading-5 text-[#89938c]">
                          Terakhir ditinjau:{" "}
                          {formatDateTime(item.reviewed_at)}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-6 text-center text-xs text-[#929b94]">
          Menampilkan {filteredRegistrations.length} dari{" "}
          {registrations.length} pendaftar.
        </div>
      </div>
    </main>
  );
}
