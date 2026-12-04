
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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

type RegistrationStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled";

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

type RegistrationApiResult = {
  success?: boolean;
  error?: string;
  message?: string;
  notificationSent?: boolean;
  notificationError?: string;
  status?: RegistrationStatus;
};

const statusLabels: Record<RegistrationStatus, string> = {
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
  cancelled: "Dibatalkan",
};

const statusStyles: Record<RegistrationStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  approved: "border-green-200 bg-green-50 text-green-700",
  rejected: "border-red-200 bg-red-50 text-red-700",
  cancelled: "border-gray-200 bg-gray-100 text-gray-600",
};

function isRegistrationStatus(
  value: unknown
): value is RegistrationStatus {
  return (
    value === "pending" ||
    value === "approved" ||
    value === "rejected" ||
    value === "cancelled"
  );
}

function formatDate(value: string | null | undefined) {
  if (!value) return "-";

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return "-";

  const date = new Date(`${value}T00:00:00+07:00`);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return (
    new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(date) + " WIB"
  );
}

function hasCV(path: string | null) {
  return Boolean(path && path.trim() && path.trim() !== "-");
}

/**
 * Menormalkan data pendidikan dari profil anggota.
 * Contoh: D4/S1, D-4, Diploma IV -> Sarjana (S1).
 */
function normalizeEducation(value: string | null | undefined) {
  if (!value) return "";

  const normalized = value
    .trim()
    .toLocaleLowerCase("id-ID")
    .replace(/\s+/g, " ");

  const educationMap: Record<string, string> = {
    sd: "SD/Sederajat",
    "sd/sederajat": "SD/Sederajat",

    smp: "SMP/Sederajat",
    "smp/sederajat": "SMP/Sederajat",

    sma: "SMA/SMK/Sederajat",
    smk: "SMA/SMK/Sederajat",
    "sma/smk": "SMA/SMK/Sederajat",
    "sma/smk/sederajat": "SMA/SMK/Sederajat",

    d1: "Diploma (D1-D3)",
    d2: "Diploma (D1-D3)",
    d3: "Diploma (D1-D3)",
    "d1-d3": "Diploma (D1-D3)",
    "diploma 1": "Diploma (D1-D3)",
    "diploma 2": "Diploma (D1-D3)",
    "diploma 3": "Diploma (D1-D3)",
    "diploma (d1-d3)": "Diploma (D1-D3)",

    d4: "Sarjana (S1)",
    "d-4": "Sarjana (S1)",
    "d4/s1": "Sarjana (S1)",
    "d-4/s1": "Sarjana (S1)",
    "diploma 4": "Sarjana (S1)",
    "diploma iv": "Sarjana (S1)",
    "sarjana terapan": "Sarjana (S1)",
    s1: "Sarjana (S1)",
    "s-1": "Sarjana (S1)",
    "diploma iv/s1": "Sarjana (S1)",
    "sarjana (s1)": "Sarjana (S1)",

    s2: "Magister (S2)",
    "s-2": "Magister (S2)",
    magister: "Magister (S2)",
    "magister (s2)": "Magister (S2)",

    s3: "Doktor (S3)",
    "s-3": "Doktor (S3)",
    doktor: "Doktor (S3)",
    "doktor (s3)": "Doktor (S3)",

    lainnya: "Lainnya",
    lain: "Lainnya",
  };

  return educationMap[normalized] || value.trim();
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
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

  const mountedRef = useRef(false);
  const fetchInProgressRef = useRef(false);

  // Mencatat aktivitas administrator ke admin_activity_logs.
  async function recordAdminActivity(
    action: string,
    description: string
  ) {
    try {
      const response = await fetch("/api/admin/activity-logs", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          action,
          category: "Agenda",
          description,
        }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);

        console.error(
          "Gagal mencatat aktivitas administrator:",
          result?.message ?? response.statusText
        );
      }
    } catch (error) {
      console.error(
        "Gagal mengirim aktivitas administrator:",
        error
      );
    }
  }

  const fetchRegistrations = useCallback(
    async (showLoading = true) => {
      if (fetchInProgressRef.current) return;

      fetchInProgressRef.current = true;

      if (showLoading && mountedRef.current) {
        setLoading(true);
      }

      if (mountedRef.current) {
        setError("");
      }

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

        if (fetchError) throw fetchError;

        const rows = (data ?? []) as unknown as Registration[];

        // Ambil profil terbaru untuk seluruh peserta yang memiliki user_id.
        // Riwayat kesehatan tetap berasal dari data pendaftaran agenda.
        const userIds = [
          ...new Set(
            rows
              .map((item) => item.user_id)
              .filter((id): id is string => Boolean(id))
          ),
        ];

        const profilesMap = new Map<string, Profile>();

        if (userIds.length > 0) {
          const { data: profiles, error: profileError } =
            await supabase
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
            console.error(
              "Gagal mengambil profil anggota:",
              profileError
            );

            throw new Error(
              "Data profil anggota belum dapat dimuat. Periksa izin akses tabel profiles."
            );
          }

          (profiles ?? []).forEach((profile) => {
            profilesMap.set(profile.id, profile as Profile);
          });
        }

        const updatedRows: Registration[] = rows.map((item) => {
          const profile = item.user_id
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
            education:
              normalizeEducation(profile.education) || item.education,
            institution:
              profile.institution?.trim() || item.institution,
          };
        });

        if (!mountedRef.current) return;

        setRegistrations(updatedRows);

        // Pertahankan catatan yang sedang diketik administrator.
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
        console.error(
          "Gagal mengambil data peserta agenda:",
          fetchError
        );

        if (mountedRef.current) {
          setError(
            getErrorMessage(
              fetchError,
              "Data peserta belum dapat dimuat. Periksa koneksi atau izin akses admin."
            )
          );
        }
      } finally {
        fetchInProgressRef.current = false;

        if (mountedRef.current && showLoading) {
          setLoading(false);
        }
      }
    },
    [supabase]
  );

  useEffect(() => {
    mountedRef.current = true;

    void fetchRegistrations();

    return () => {
      mountedRef.current = false;
    };
  }, [fetchRegistrations]);

  // Realtime untuk perubahan profil anggota.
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
          console.error(
            "Realtime profil anggota gagal terhubung."
          );
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, fetchRegistrations]);

  // Memperbarui status dan mengirim notifikasi ke dashboard anggota.
  async function updateRegistration(
    registration: Registration,
    nextStatus: RegistrationStatus
  ) {
    if (updatingId) return;

    setUpdatingId(registration.id);
    setMessage("");
    setError("");

    const adminNotes = notes[registration.id]?.trim() || null;

    try {
      const response = await fetch(
        "/api/admin/agenda/registration-status",
        {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            registrationId: registration.id,
            status: nextStatus,
            adminNotes,
          }),
        }
      );

      let result: RegistrationApiResult = {};

      try {
        result = await response.json();
      } catch {
        throw new Error("Respons server tidak dapat dibaca.");
      }

      if (!response.ok) {
        throw new Error(
          result.error || "Status pendaftaran gagal diperbarui."
        );
      }

      // Pencatatan hanya dilakukan setelah API berhasil.
      const statusChanged = registration.status !== nextStatus;

      const notesChanged =
        (registration.admin_notes ?? "") !== (adminNotes ?? "");

      const agendaTitle =
        registration.agenda?.title ?? "Agenda tidak diketahui";

      const participantName =
        registration.full_name || "Peserta tanpa nama";

      // Catat perubahan status.
      if (statusChanged) {
        const actionByStatus: Record<RegistrationStatus, string> = {
          pending: "Mengembalikan peserta ke Menunggu",
          approved: "Menyetujui peserta agenda",
          rejected: "Menolak pendaftaran peserta",
          cancelled: "Membatalkan pendaftaran peserta",
        };

        await recordAdminActivity(
          actionByStatus[nextStatus],
          `Mengubah status pendaftaran ${participantName} pada agenda "${agendaTitle}" dari ${statusLabels[registration.status]} menjadi ${statusLabels[nextStatus]}.`
        );
      }

      // Catat perubahan catatan tanpa menyimpan isi catatannya.
      if (notesChanged) {
        await recordAdminActivity(
          "Memperbarui catatan peserta agenda",
          `Memperbarui catatan admin untuk peserta ${participantName} pada agenda "${agendaTitle}".`
        );
      }

      if (!mountedRef.current) return;

      setRegistrations((current) =>
        current.map((item) =>
          item.id === registration.id
            ? {
                ...item,
                status: nextStatus,
                admin_notes: adminNotes,
                reviewed_at: new Date().toISOString(),
              }
            : item
        )
      );

      setNotes((current) => ({
        ...current,
        [registration.id]: adminNotes ?? "",
      }));

      const isFinalStatus =
        nextStatus === "approved" || nextStatus === "rejected";

      if (isFinalStatus && statusChanged) {
        if (!registration.user_id) {
          setMessage(
            `Status pendaftaran ${registration.full_name} berhasil diubah menjadi ${statusLabels[nextStatus]}. Pendaftar umum tidak memiliki akun anggota untuk menerima notifikasi dashboard.`
          );
        } else if (result.notificationSent) {
          setMessage(
            `Status ${registration.full_name} berhasil diubah menjadi ${statusLabels[nextStatus]}. Notifikasi berhasil dikirim ke dashboard anggota.`
          );
        } else {
          setMessage(
            `Status ${registration.full_name} berhasil diubah menjadi ${statusLabels[nextStatus]}, tetapi notifikasi dashboard belum berhasil dikirim${result.notificationError ? `: ${result.notificationError}` : "."}`
          );
        }
      } else {
        setMessage(
          `Status pendaftaran ${registration.full_name} berhasil diperbarui.`
        );
      }
    } catch (updateError) {
      console.error(
        "Gagal memperbarui pendaftaran:",
        updateError
      );

      if (mountedRef.current) {
        setError(
          getErrorMessage(
            updateError,
            "Terjadi kesalahan saat memperbarui pendaftaran."
          )
        );
      }
    } finally {
      if (mountedRef.current) {
        setUpdatingId(null);
      }
    }
  }

  // Unduh CV hanya untuk peserta yang bukan anggota terdaftar.
  async function downloadCV(registration: Registration) {
    if (registration.user_id) {
      setError(
        "CV hanya tersedia untuk peserta dari luar anggota yayasan."
      );
      return;
    }

    if (!hasCV(registration.cv_path)) {
      setError("Peserta ini belum mengunggah CV.");
      return;
    }

    if (downloadingId) return;

    setDownloadingId(registration.id);
    setError("");
    setMessage("");

    try {
      const { data, error: signedUrlError } = await supabase.storage
        .from("agenda-cvs")
        .createSignedUrl(registration.cv_path!, 60, {
          download: true,
        });

      if (signedUrlError || !data?.signedUrl) {
        console.error(
          "Gagal membuat tautan CV:",
          signedUrlError
        );

        throw new Error(
          "CV tidak dapat diakses. Periksa izin Storage admin."
        );
      }

      const anchor = document.createElement("a");
      anchor.href = data.signedUrl;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.download = "";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } catch (downloadError) {
      console.error("Gagal mengunduh CV:", downloadError);

      if (mountedRef.current) {
        setError(
          getErrorMessage(
            downloadError,
            "Terjadi kesalahan saat mengunduh CV."
          )
        );
      }
    } finally {
      if (mountedRef.current) {
        setDownloadingId(null);
      }
    }
  }

  const filteredRegistrations = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("id-ID");

    return registrations.filter((item) => {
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
          String(value ?? "")
            .toLocaleLowerCase("id-ID")
            .includes(keyword)
        );

      // "Semua Status" hanya menampilkan pendaftaran aktif.
      // Riwayat pembatalan dapat dilihat melalui filter "Dibatalkan".
      const matchesStatus =
        filterStatus === "all"
          ? item.status !== "cancelled"
          : item.status === filterStatus;

      const matchesCategory =
        filterCategory === "all" ||
        item.participant_category === filterCategory;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [
    registrations,
    search,
    filterStatus,
    filterCategory,
  ]);

  const pendingCount = useMemo(
    () =>
      registrations.filter((item) => item.status === "pending")
        .length,
    [registrations]
  );

  const approvedCount = useMemo(
    () =>
      registrations.filter((item) => item.status === "approved")
        .length,
    [registrations]
  );

  const rejectedCount = useMemo(
    () =>
      registrations.filter((item) => item.status === "rejected")
        .length,
    [registrations]
  );

  const umkmCount = useMemo(
    () =>
      registrations.filter(
        (item) =>
          item.registration_type === "umkm" &&
          item.status !== "cancelled"
      ).length,
    [registrations]
  );

  // Ekspor data peserta ke Excel.
  function exportToExcel() {
    if (filteredRegistrations.length === 0) return;

    const exportData = filteredRegistrations.map((item, index) => {
      const status = isRegistrationStatus(item.status)
        ? statusLabels[item.status]
        : "Tidak diketahui";

      return {
        No: index + 1,
        "Nama Peserta": item.full_name || "-",
        Email: item.email || "-",
        "Nomor Telepon": item.phone || "-",
        "Kategori Peserta": item.participant_category || "-",
        "Jenis Pendaftaran":
          item.registration_type === "umkm" ? "UMKM" : "Reguler",
        "Nama Agenda": item.agenda?.title ?? "-",
        "Kategori Agenda": item.agenda?.category ?? "-",
        "Tanggal Agenda": item.agenda?.event_date
          ? formatDate(item.agenda.event_date)
          : "-",
        "Tanggal Pendaftaran": formatDateTime(item.created_at),
        Alamat: item.address ?? "-",
        "Instansi / Organisasi": item.institution ?? "-",
        "Pendidikan Terakhir": item.education ?? "-",
        "Riwayat Kesehatan": item.medical_history ?? "-",
        "Nama Usaha": item.business_name ?? "-",
        "Jenis Usaha": item.business_type ?? "-",
        "Produk / Jasa": item.business_products ?? "-",
        "Lama Usaha": item.business_duration ?? "-",
        "Deskripsi Usaha": item.business_description ?? "-",
        NIB: item.business_nib ?? "-",
        Status: status,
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
      { wch: 40 },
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

    if (worksheet["!ref"]) {
      worksheet["!autofilter"] = {
        ref: worksheet["!ref"],
      };
    }

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Data Peserta"
    );

    const date = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    XLSX.writeFile(
      workbook,
      `data-peserta-agenda-${date}.xlsx`
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f7f2] px-4 py-6 text-[#26332e] sm:px-6 sm:py-7 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/admin/agenda"
          className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-[#153f32] transition hover:text-[#b18b43] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
        >
          <ArrowLeft size={17} />
          Kembali ke Kelola Agenda
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b18b43]">
              Administrasi Agenda
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#153f32] sm:text-3xl">
              Peserta Agenda
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6b756f]">
              Kelola pendaftaran peserta, periksa kelengkapan data,
              tinjau CV peserta nonanggota, informasi usaha UMKM,
              dan tentukan status pendaftaran.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-row">
            <button
              type="button"
              onClick={exportToExcel}
              disabled={loading || filteredRegistrations.length === 0}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#153f32] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
            >
              <Download size={16} />
              Ekspor Excel
            </button>

            <button
              type="button"
              onClick={() => void fetchRegistrations()}
              disabled={loading}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#dce3dd] bg-white px-4 py-3 text-sm font-semibold text-[#153f32] transition hover:bg-[#edf3ef] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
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
        <section
          aria-label="Ringkasan peserta agenda"
          className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
        >
          {[
            {
              label: "Total Pendaftar",
              value: registrations.filter(
                (item) => item.status !== "cancelled"
              ).length,
              icon: Users,
              color: "text-[#153f32]",
            },
            {
              label: "Menunggu",
              value: pendingCount,
              icon: Clock3,
              color: "text-amber-600",
            },
            {
              label: "Disetujui",
              value: approvedCount,
              icon: CheckCircle2,
              color: "text-green-600",
            },
            {
              label: "Ditolak",
              value: rejectedCount,
              icon: XCircle,
              color: "text-red-600",
            },
            {
              label: "Pelaku UMKM",
              value: umkmCount,
              icon: Store,
              color: "text-[#b18b43]",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#e5e9e4] bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-[#6b756f]">
                    {stat.label}
                  </p>
                  <Icon
                    className={stat.color}
                    size={21}
                    aria-hidden="true"
                  />
                </div>

                <p className={`mt-3 text-3xl font-bold tabular-nums ${stat.color}`}>
                  {loading && registrations.length === 0
                    ? "—"
                    : stat.value}
                </p>
              </div>
            );
          })}
        </section>

        {message && (
          <div
            role="status"
            aria-live="polite"
            className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm leading-6 text-green-800"
          >
            {message}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void fetchRegistrations()}
              className="shrink-0 font-semibold underline underline-offset-2"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* PENCARIAN DAN FILTER */}
        <section
          aria-label="Pencarian dan filter peserta"
          className="mb-6 grid gap-3 rounded-2xl border border-[#e5e9e4] bg-white p-4 shadow-sm md:grid-cols-[minmax(0,1fr)_190px_210px]"
        >
          <div className="relative min-w-0">
            <Search
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#929b94]"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama, email, usaha, atau agenda..."
              aria-label="Cari peserta agenda"
              className="min-h-11 w-full rounded-xl border border-[#dce3dd] bg-white py-3 pl-11 pr-4 text-sm text-[#26332e] outline-none transition placeholder:text-[#929b94] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(event) => setFilterStatus(event.target.value)}
            aria-label="Filter status pendaftaran"
            className="min-h-11 w-full rounded-xl border border-[#dce3dd] bg-white px-4 py-3 text-sm text-[#26332e] outline-none focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
          >
            <option value="all">Semua Status</option>
            <option value="pending">Menunggu</option>
            <option value="approved">Disetujui</option>
            <option value="rejected">Ditolak</option>
            <option value="cancelled">Dibatalkan</option>
          </select>

          <select
            value={filterCategory}
            onChange={(event) => setFilterCategory(event.target.value)}
            aria-label="Filter kategori peserta"
            className="min-h-11 w-full rounded-xl border border-[#dce3dd] bg-white px-4 py-3 text-sm text-[#26332e] outline-none focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
          >
            <option value="all">Semua Kategori</option>
            <option value="Umum">Umum</option>
            <option value="Anggota Yayasan">Anggota Yayasan</option>
            <option value="Relawan">Relawan</option>
            <option value="Mitra/Undangan">Mitra/Undangan</option>
            <option value="Media">Media</option>
            <option value="Pelaku UMKM">Pelaku UMKM</option>
          </select>
        </section>

        {/* DAFTAR PESERTA */}
        {loading ? (
          <div
            className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-[#e5e9e4] bg-white"
            role="status"
            aria-live="polite"
          >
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
            <Users
              size={38}
              aria-hidden="true"
              className="mx-auto text-[#aab4ac]"
            />
            <h2 className="mt-4 font-bold text-[#153f32]">
              Belum Ada Data Peserta
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#6b756f]">
              {registrations.length === 0
                ? "Pendaftaran peserta agenda akan muncul di halaman ini."
                : "Tidak ada peserta yang sesuai dengan pencarian atau filter."}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredRegistrations.map((item) => {
              const isUmkm = item.registration_type === "umkm";

              const currentStatus = isRegistrationStatus(item.status)
                ? item.status
                : "pending";

              const isUpdating = updatingId === item.id;
              const isDownloading = downloadingId === item.id;

              // CV hanya ditampilkan untuk peserta nonanggota.
              const canDownloadCV = !item.user_id;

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
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[currentStatus]}`}
                        >
                          {statusLabels[currentStatus]}
                        </span>

                        <span className="inline-flex rounded-full bg-[#edf3ef] px-3 py-1 text-xs font-semibold text-[#153f32]">
                          {item.participant_category || "Umum"}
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

                      <h2 className="mt-3 break-words text-xl font-bold text-[#153f32]">
                        {item.full_name || "Nama tidak tersedia"}
                      </h2>

                      <p className="mt-1 break-all text-sm text-[#6b756f]">
                        {item.email || "-"}
                      </p>

                      <p className="mt-1 break-words text-sm text-[#6b756f]">
                        {item.phone || "-"}
                      </p>
                    </div>

                    <div className="shrink-0 rounded-xl bg-[#f7f7f2] p-3 text-left sm:bg-transparent sm:p-0 sm:text-right">
                      <p className="text-xs text-[#929b94]">
                        Tanggal Pendaftaran
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#34433a]">
                        {formatDateTime(item.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_300px]">
                    <div className="min-w-0 space-y-5">
                      {/* INFORMASI AGENDA */}
                      <div>
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#929b94]">
                          Agenda yang Diikuti
                        </p>

                        <p className="break-words font-semibold text-[#26332e]">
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
                        <div className="rounded-2xl border border-[#eadfca] bg-[#fffaf0] p-4 sm:p-5">
                          <div className="flex items-center gap-3 border-b border-[#eadfca] pb-4">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f2e6ca] text-[#8a6a2e]">
                              <Store size={21} />
                            </div>

                            <div className="min-w-0">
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
                              <p className="mt-1 break-words text-base font-bold text-[#34433a]">
                                {item.business_name || item.institution || "-"}
                              </p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                              <div className="flex min-w-0 gap-3">
                                <BriefcaseBusiness
                                  size={19}
                                  className="mt-0.5 shrink-0 text-[#b18b43]"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs text-[#92907f]">
                                    Jenis Usaha
                                  </p>
                                  <p className="mt-1 break-words text-sm font-medium text-[#34433a]">
                                    {item.business_type || "-"}
                                  </p>
                                </div>
                              </div>

                              <div className="flex min-w-0 gap-3">
                                <Clock3
                                  size={19}
                                  className="mt-0.5 shrink-0 text-[#b18b43]"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs text-[#92907f]">
                                    Lama Usaha
                                  </p>
                                  <p className="mt-1 break-words text-sm font-medium text-[#34433a]">
                                    {item.business_duration || "-"}
                                  </p>
                                </div>
                              </div>

                              <div className="flex min-w-0 gap-3 sm:col-span-2">
                                <MapPin
                                  size={19}
                                  className="mt-0.5 shrink-0 text-[#b18b43]"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs text-[#92907f]">
                                    Alamat Usaha
                                  </p>
                                  <p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-[#34433a]">
                                    {item.address || "-"}
                                  </p>
                                </div>
                              </div>

                              <div className="flex min-w-0 gap-3 sm:col-span-2">
                                <Package
                                  size={19}
                                  className="mt-0.5 shrink-0 text-[#b18b43]"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs text-[#92907f]">
                                    Produk / Jasa yang Ditawarkan
                                  </p>
                                  <p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-[#34433a]">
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
                                <p className="mt-2 whitespace-pre-line break-words text-sm leading-7 text-[#5d5140]">
                                  {item.business_description}
                                </p>
                              </div>
                            )}

                            <div className="border-t border-[#eadfca] pt-4">
                              <p className="text-xs text-[#92907f]">
                                Nomor Induk Berusaha (NIB)
                              </p>
                              <p className="mt-1 break-all text-sm font-medium text-[#34433a]">
                                {item.business_nib || "Tidak dicantumkan"}
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <>
                          {/* INFORMASI PESERTA NON-UMKM */}
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div className="flex min-w-0 gap-3">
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

                            <div className="flex min-w-0 gap-3">
                              <GraduationCap
                                size={19}
                                className="mt-0.5 shrink-0 text-[#b18b43]"
                              />
                              <div className="min-w-0">
                                <p className="text-xs text-[#929b94]">
                                  Pendidikan Terakhir
                                </p>
                                <p className="mt-1 break-words text-sm text-[#34433a]">
                                  {item.education || "-"}
                                </p>
                              </div>
                            </div>

                            <div className="flex min-w-0 gap-3">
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

                            {/* CV hanya muncul untuk peserta nonanggota */}
                            {canDownloadCV && (
                              <div className="flex min-w-0 gap-3">
                                <FileText
                                  size={19}
                                  className="mt-0.5 shrink-0 text-[#b18b43]"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs text-[#929b94]">
                                    Curriculum Vitae
                                  </p>

                                  {hasCV(item.cv_path) ? (
                                    <button
                                      type="button"
                                      onClick={() => void downloadCV(item)}
                                      disabled={Boolean(downloadingId)}
                                      className="mt-1 inline-flex min-h-8 items-center gap-2 text-sm font-semibold text-[#153f32] hover:text-[#b18b43] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32]"
                                    >
                                      {isDownloading ? (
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
                            )}
                          </div>
                        </>
                      )}

                      {/* RIWAYAT KESEHATAN UNTUK SEMUA KATEGORI */}
                      <div className="rounded-xl bg-[#fffaf0] p-4">
                        <div className="flex gap-3">
                          <HeartPulse
                            size={19}
                            className="mt-0.5 shrink-0 text-[#b18b43]"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#8a6a2e]">
                              Riwayat Penyakit / Kondisi Kesehatan
                            </p>
                            <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-[#5d5140]">
                              {item.medical_history || "Tidak dicantumkan"}
                            </p>
                          </div>
                        </div>
                      </div>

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
                              <p className="mt-1 break-words text-sm font-medium text-[#34433a]">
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
                    <aside className="h-fit rounded-xl border border-[#e5e9e4] bg-[#fafbf8] p-4 sm:p-5">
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
                        maxLength={2000}
                        value={notes[item.id] ?? ""}
                        onChange={(event) =>
                          setNotes((current) => ({
                            ...current,
                            [item.id]: event.target.value,
                          }))
                        }
                        placeholder="Tulis catatan untuk pendaftar..."
                        disabled={isUpdating}
                        className="w-full resize-y rounded-xl border border-[#dce3dd] bg-white px-3 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#929b94] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10 disabled:opacity-60"
                      />

                      <p className="mt-1 text-right text-xs text-[#929b94]">
                        {(notes[item.id] ?? "").length}/2000
                      </p>

                      <div className="mt-4 grid grid-cols-1 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void updateRegistration(item, "approved")
                          }
                          disabled={Boolean(updatingId)}
                          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#153f32] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
                        >
                          {isUpdating ? (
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
                          disabled={Boolean(updatingId)}
                          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                        >
                          <XCircle size={16} />
                          Tolak Pendaftaran
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void updateRegistration(item, "pending")
                          }
                          disabled={Boolean(updatingId)}
                          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#dce3dd] bg-white px-4 py-3 text-sm font-semibold text-[#536158] transition hover:bg-[#edf3ef] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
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
                    </aside>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-6 text-center text-xs text-[#929b94]">
          Menampilkan {filteredRegistrations.length} dari{" "}
          {registrations.filter((item) => item.status !== "cancelled").length}{" "}
          pendaftar aktif.
          {filterStatus === "cancelled" && (
            <span className="ml-1">
              (termasuk riwayat pembatalan)
            </span>
          )}
        </div>
      </div>
    </main>
  );
}
