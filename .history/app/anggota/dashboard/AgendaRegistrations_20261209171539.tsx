"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, CalendarDays, Clock3, CalendarCheck } from "lucide-react";

type AgendaRegistration = {
  id: string;
  agenda_id: string;
  status: string;
  created_at: string;
  agenda: {
    title: string;
    event_date: string | null;
    start_time: string | null;
    location: string | null;
  } | null;
};

type Props = {
  registrations: AgendaRegistration[];
};

const statusConfig: Record<
  string,
  { label: string; className: string }
> = {
  pending: {
    label: "Menunggu Verifikasi",
    className: "bg-amber-50 text-amber-700",
  },
  approved: {
    label: "Disetujui",
    className: "bg-green-50 text-green-700",
  },
  rejected: {
    label: "Ditolak",
    className: "bg-red-50 text-red-700",
  },
  cancelled: {
    label: "Dibatalkan",
    className: "bg-gray-100 text-gray-600",
  },
};

export default function AgendaRegistrations({
  registrations,
}: Props) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function cancelRegistration(registration: AgendaRegistration) {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin membatalkan pendaftaran agenda "${registration.agenda?.title || "ini"}"?`
    );

    if (!confirmed) return;

    setLoadingId(registration.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/anggota/agenda/cancel", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          registrationId: registration.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Gagal membatalkan pendaftaran."
        );
      }

      setSuccess("Pendaftaran agenda berhasil dibatalkan.");

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat membatalkan pendaftaran."
      );
    } finally {
      setLoadingId(null);
    }
  }

  function formatDate(value: string | null) {
    if (!value) return "Tanggal belum ditentukan";

    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(value));
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E8EAE5] bg-white shadow-sm">
      <div className="border-b border-[#EEF0EB] px-6 py-5 sm:px-7">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B18D42]">
          AKTIVITAS ANGGOTA
        </p>

        <h3 className="mt-2 text-lg font-bold text-[#26332E]">
          Pendaftaran Agenda Saya
        </h3>

        <p className="mt-1 text-sm text-[#8A938E]">
          Pantau status dan kelola pendaftaran agenda Anda.
        </p>
      </div>

      <div className="space-y-4 p-6 sm:p-7">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {registrations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DDE3DC] px-5 py-10 text-center">
            <div className="flex justify-center text-[#B18D42]">
              <CalendarCheck size={34} strokeWidth={1.6} />
            </div>

            <p className="mt-3 font-semibold text-[#26332E]">
              Belum Ada Pendaftaran Agenda
            </p>

            <p className="mt-2 text-sm text-[#8A938E]">
              Agenda yang Anda daftarkan akan muncul di bagian ini.
            </p>

            <a
              href="/agenda"
              className="mt-5 inline-flex rounded-xl bg-[#153F32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#205744]"
              style={{ color: "#FFFFFF" }}
            >
              Jelajahi Agenda
            </a>
          </div>
        ) : (
          registrations.map((registration) => {
            const status =
              statusConfig[registration.status] || {
                label: registration.status,
                className: "bg-gray-100 text-gray-600",
              };

            const canCancel = [
              "pending",
              "approved",
            ].includes(registration.status);

            const isLoading = loadingId === registration.id;

            return (
              <article
                key={registration.id}
                className="rounded-xl border border-[#E8EAE5] p-5 transition hover:border-[#D8B76A]/60"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <h4 className="mt-3 font-bold text-[#26332E]">
                      {registration.agenda?.title ||
                        "Agenda tidak tersedia"}
                    </h4>

                    <div className="mt-3 space-y-2 text-sm text-[#7A847E]">
                      <p className="flex items-center gap-2">
                        <CalendarDays
                          size={16}
                          className="shrink-0 text-[#B18D42]"
                        />
                        <span>
                          {formatDate(
                            registration.agenda?.event_date || null
                          )}
                        </span>
                      </p>

                      {registration.agenda?.start_time && (
                        <p className="flex items-center gap-2">
                          <Clock3
                            size={16}
                            className="shrink-0 text-[#B18D42]"
                          />
                          <span>
                            {registration.agenda.start_time}
                          </span>
                        </p>
                      )}

                      {registration.agenda?.location && (
                        <p className="flex items-start gap-2">
                          <MapPin
                            size={16}
                            className="mt-0.5 shrink-0 text-[#B18D42]"
                          />
                          <span>{registration.agenda.location}</span>
                        </p>
                      )}

                      <p className="flex items-center gap-2 pt-1 text-xs text-[#A0A8A2]">
                        <Clock3 size={13} className="shrink-0" />
                        <span>
                          Didaftarkan pada{" "}
                          {formatDate(registration.created_at)}
                        </span>
                      </p>
                    </div>
                  </div>

                  {canCancel && (
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() =>
                        cancelRegistration(registration)
                      }
                      className="shrink-0 rounded-xl border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isLoading
                        ? "Memproses..."
                        : "Batalkan Pendaftaran"}
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}