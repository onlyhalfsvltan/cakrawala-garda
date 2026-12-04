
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
} from "lucide-react";

type MemberAgendaRegistrationFormProps = {
  agendaId: string;
};

export default function MemberAgendaRegistrationForm({
  agendaId,
}: MemberAgendaRegistrationFormProps) {
  const supabase = createClient();

  const [checking, setChecking] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function checkLogin() {
      const { data, error } = await supabase.auth.getUser();

      if (!mounted) return;

      setLoggedIn(!error && !!data.user);
      setChecking(false);
    }

    checkLogin();

    return () => {
      mounted = false;
    };
  }, [supabase]);

  async function handleRegister() {
    setSubmitting(true);
    setError("");

    try {
      const { error: registrationError } = await supabase.rpc(
        "register_agenda_member",
        {
          p_agenda_id: agendaId,
        }
      );

      if (registrationError) {
        throw registrationError;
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
          Memeriksa akun anggota...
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
          Agenda ini hanya dapat diikuti oleh anggota Yayasan Cakrawala Garda
          Indonesia yang sudah memiliki akun dan telah disetujui sebagai
          anggota. Silakan login terlebih dahulu untuk melanjutkan pendaftaran.
        </p>

        <Link
          href="/anggota/login"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26]"
        >
          Login Anggota
          <ArrowRight className="h-4 w-4" />
        </Link>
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
          Pendaftaran agenda kamu sudah kami terima. Silakan menunggu proses
          pemeriksaan dan persetujuan dari administrator yayasan.
        </p>

        <div className="mt-5 rounded-xl bg-white p-4 text-sm text-gray-600">
          <p className="font-semibold text-gray-800">
            Status pendaftaran: Menunggu
          </p>
          <p className="mt-1">
            Kamu dapat memantau informasi selanjutnya melalui pihak yayasan.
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
        Kamu sedang login menggunakan akun anggota. Data identitas akan
        diambil secara otomatis dari profil dan data keanggotaan yayasan.
      </p>

      <div className="mt-5 rounded-xl bg-gray-50 p-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
          <div>
            <p className="text-sm font-semibold text-gray-800">
              Identitas otomatis
            </p>
            <p className="mt-1 text-xs leading-5 text-gray-500">
              Nama, email, nomor telepon, dan alamat diambil dari data akun
              anggota yang telah disetujui.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <p className="text-sm leading-6 text-red-700">{error}</p>
        </div>
      )}

      <button
        type="button"
        onClick={handleRegister}
        disabled={submitting}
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
