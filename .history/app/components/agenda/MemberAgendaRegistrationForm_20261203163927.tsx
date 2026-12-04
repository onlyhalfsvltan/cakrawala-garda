
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  LockKeyhole,
  Users,
  ArrowRight,
  ShieldAlert,
  FileText,
} from "lucide-react";

type Props = {
  agendaId: string;
};

export default function MemberAgendaRegistrationForm({
  agendaId,
}: Props) {
  const [checking, setChecking] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [eligible, setEligible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [checkError, setCheckError] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");

  useEffect(() => {
    let mounted = true;

    async function checkMember() {
      const supabase = createClient();

      try {
        const {
          data: authData,
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !authData.user) {
          if (mounted) {
            setLoggedIn(false);
            setChecking(false);
          }
          return;
        }

        if (mounted) {
          setLoggedIn(true);
        }

        const {
          data,
          error: eligibilityError,
        } = await supabase.rpc(
          "check_member_agenda_eligibility"
        );

        if (eligibilityError) {
          throw eligibilityError;
        }

        if (mounted) {
          setEligible(data === true);
        }
      } catch (err) {
        console.error(
          "Gagal memeriksa status anggota:",
          err
        );

        if (mounted) {
          setEligible(false);
          setCheckError(
            "Tidak dapat memeriksa status keanggotaan. Silakan muat ulang halaman."
          );
        }
      } finally {
        if (mounted) {
          setChecking(false);
        }
      }
    }

    checkMember();

    return () => {
      mounted = false;
    };
  }, []);

  async function handleRegister() {
    if (!medicalHistory.trim()) {
      setError("Riwayat penyakit wajib diisi.");
      return;
    }

    if (medicalHistory.trim().length > 2000) {
      setError(
        "Riwayat penyakit maksimal 2.000 karakter."
      );
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const formData = new FormData();

      formData.append("agendaId", agendaId);
      formData.append("memberRegistration", "true");
      formData.append(
        "medicalHistory",
        medicalHistory.trim()
      );

      const response = await fetch(
        "/api/agenda/register",
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Terjadi kesalahan saat mendaftar agenda."
        );
      }

      setSuccess(true);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mendaftar agenda.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (checking) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#153f32]" />
        <p className="mt-3 text-sm text-gray-500">
          Memeriksa status akun dan keanggotaan...
        </p>
      </div>
    );
  }

  if (!loggedIn) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100">
          <LockKeyhole className="h-6 w-6 text-amber-700" />
        </div>

        <h3 className="mt-4 text-lg font-bold text-gray-900">
          Khusus Anggota Yayasan
        </h3>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          Agenda ini hanya dapat diikuti oleh anggota Yayasan
          Cakrawala Garda Indonesia yang telah disetujui.
          Silakan login menggunakan akun anggota untuk
          melanjutkan.
        </p>

        <Link
          href="/anggota/login"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102f26] hover:!text-white"
        >
          Login Anggota
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (checkError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-3">
          <AlertCircle className="h-6 w-6 text-red-600" />
          <h3 className="font-bold text-red-800">
            Pemeriksaan Keanggotaan Gagal
          </h3>
        </div>

        <p className="mt-3 text-sm text-red-700">
          {checkError}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold text-white hover:bg-[#102f26]"
        >
          Muat Ulang Halaman
        </button>
      </div>
    );
  }

  if (!eligible) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100">
          <ShieldAlert className="h-6 w-6 text-amber-700" />
        </div>

        <h3 className="mt-4 text-lg font-bold text-gray-900">
          Keanggotaan Belum Disetujui
        </h3>

        <p className="mt-2 text-sm leading-7 text-gray-600">
          Akun yang sedang kamu gunakan belum tercatat
          sebagai anggota yayasan dengan status disetujui.
          Pendaftaran agenda ini hanya tersedia bagi anggota
          yang telah mendapatkan persetujuan administrator.
        </p>

        <div className="mt-5 rounded-xl border border-amber-200 bg-white p-4">
          <p className="text-sm font-semibold text-gray-800">
            Akses Pendaftaran Tidak Tersedia
          </p>

          <p className="mt-1 text-xs leading-5 text-gray-500">
            Jika kamu sudah mengajukan keanggotaan, silakan
            menunggu persetujuan atau menghubungi administrator
            yayasan.
          </p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-6 sm:p-8">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 className="h-8 w-8 text-green-700" />
        </div>

        <h3 className="mt-4 text-xl font-bold text-gray-900">
          Pendaftaran Berhasil!
        </h3>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          Pendaftaran agenda kamu sudah kami terima.
          Silakan menunggu pemeriksaan dan persetujuan
          administrator yayasan.
        </p>

        <div className="mt-5 rounded-xl bg-white p-4 text-sm text-gray-600">
          <p className="font-semibold text-gray-800">
            Status pendaftaran: Menunggu
          </p>

          <p className="mt-1">
            Informasi selanjutnya akan disampaikan oleh
            pihak yayasan.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eaf1ed]">
        <Users className="h-6 w-6 text-[#153f32]" />
      </div>

      <h3 className="mt-4 text-xl font-bold text-gray-900">
        Pendaftaran Anggota
      </h3>

      <p className="mt-2 text-sm leading-6 text-gray-600">
        Akun kamu telah terverifikasi sebagai anggota yayasan
        yang disetujui. Identitas anggota akan diambil
        otomatis dari data keanggotaan.
      </p>

      <div className="mt-5 rounded-xl bg-gray-50 p-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />

          <div>
            <p className="text-sm font-semibold text-gray-800">
              Anggota Terverifikasi
            </p>

            <p className="mt-1 text-xs leading-5 text-gray-500">
              Nama, email, nomor telepon, alamat, dan data
              keanggotaan akan digunakan untuk pendaftaran ini.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <label
          htmlFor="medicalHistory"
          className="mb-2 block text-sm font-semibold text-gray-800"
        >
          Riwayat Penyakit
          <span className="ml-1 text-red-500">*</span>
        </label>

        <textarea
          id="medicalHistory"
          name="medicalHistory"
          value={medicalHistory}
          onChange={(event) =>
            setMedicalHistory(event.target.value)
          }
          rows={4}
          maxLength={2000}
          placeholder="Tuliskan riwayat penyakit atau alergi yang perlu diketahui panitia. Jika tidak ada, tuliskan Tidak ada."
          disabled={submitting}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10 disabled:bg-gray-100"
        />

        <p className="mt-1 text-right text-xs text-gray-400">
          {medicalHistory.length}/2000 karakter
        </p>
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <FileText className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />

        <p className="text-xs leading-5 text-blue-800">
          Kamu tidak perlu mengunggah CV atau mengisi ulang
          identitas. Data tersebut akan menggunakan informasi
          yang sudah tersimpan di yayasan.
        </p>
      </div>

      {error && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

          <p className="text-sm leading-6 text-red-700">
            {error}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={handleRegister}
        disabled={submitting || !medicalHistory.trim()}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Memproses Pendaftaran...
          </>
        ) : (
          <>
            Daftar Sekarang
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>

      <p className="mt-3 text-center text-xs text-gray-400">
        Pendaftaran akan diperiksa oleh administrator yayasan.
      </p>
    </div>
  );
}
