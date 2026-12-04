"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { connection } from "next/server";
type AgendaRegistrationFormProps = {
  agendaId: string;
};

export default function AgendaRegistrationForm({
  agendaId,
}: AgendaRegistrationFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [institution, setInstitution] = useState("");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSuccess("");
    setError("");

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError("Nama, email, dan nomor telepon wajib diisi.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error: registrationError } = await supabase.rpc(
        "register_agenda_participant",
        {
          p_agenda_id: agendaId,
          p_full_name: fullName.trim(),
          p_email: email.trim().toLowerCase(),
          p_phone: phone.trim(),
          p_institution: institution.trim() || null,
        }
      );

      if (registrationError) {
        const message = registrationError.message.toLowerCase();

        if (registrationError.code === "23505") {
          throw new Error(
            "Email tersebut sudah terdaftar pada Agenda ini."
          );
        }

        if (message.includes("kuota pendaftaran telah penuh")) {
          throw new Error(
            "Maaf, kuota pendaftaran Agenda ini sudah penuh."
          );
        }

        if (
          message.includes("agenda tidak ditemukan") ||
          message.includes("belum dipublikasikan")
        ) {
          throw new Error(
            "Agenda ini tidak tersedia untuk pendaftaran."
          );
        }

        if (
          message.includes("nama, email, dan nomor telepon wajib diisi")
        ) {
          throw new Error(
            "Nama, email, dan nomor telepon wajib diisi."
          );
        }

        console.error("Gagal mengambil pendaftaran:", registrationError);

        throw new Error(
          "Pendaftaran belum berhasil. Silakan coba kembali."
        );
      }

      setSuccess(
        "Pendaftaran berhasil dikirim! Silakan menunggu informasi selanjutnya dari pihak yayasan."
      );

      setFullName("");
      setEmail("");
      setPhone("");
      setInstitution("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan. Silakan coba kembali."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#dce3dd] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#9aa49d] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <section
      id="pendaftaran"
      className="rounded-2xl border border-[#e5e9e4] bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="mb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#b18b43]">
          Pendaftaran Peserta
        </p>

        <h2 className="text-2xl font-bold text-[#153f32]">
          Daftar Agenda
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#6b756f]">
          Isi formulir berikut dengan data yang benar untuk mendaftarkan
          diri sebagai peserta Agenda ini.
        </p>
      </div>

      {success && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm leading-6 text-green-800"
        >
          {success}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="registration-name"
            className="mb-2 block text-sm font-semibold text-[#26332e]"
          >
            Nama Lengkap <span className="text-red-500">*</span>
          </label>

          <input
            id="registration-name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Masukkan nama lengkap"
            maxLength={150}
            required
            disabled={loading}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="registration-email"
            className="mb-2 block text-sm font-semibold text-[#26332e]"
          >
            Alamat Email <span className="text-red-500">*</span>
          </label>

          <input
            id="registration-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nama@email.com"
            maxLength={254}
            required
            disabled={loading}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="registration-phone"
            className="mb-2 block text-sm font-semibold text-[#26332e]"
          >
            Nomor Telepon / WhatsApp{" "}
            <span className="text-red-500">*</span>
          </label>

          <input
            id="registration-phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="Contoh: 081234567890"
            maxLength={25}
            required
            disabled={loading}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="registration-institution"
            className="mb-2 block text-sm font-semibold text-[#26332e]"
          >
            Asal Instansi / Organisasi{" "}
            <span className="font-normal text-[#89938c]">
              (Opsional)
            </span>
          </label>

          <input
            id="registration-institution"
            type="text"
            autoComplete="organization"
            value={institution}
            onChange={(event) => setInstitution(event.target.value)}
            placeholder="Nama sekolah, kampus, komunitas, atau instansi"
            maxLength={200}
            disabled={loading}
            className={inputClass}
          />
        </div>

        <p className="text-xs leading-5 text-[#89938c]">
          Data yang kamu kirim akan digunakan oleh pihak yayasan untuk
          keperluan administrasi dan komunikasi terkait Agenda.
        </p>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center rounded-xl bg-[#153f32] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? "Mengirim Pendaftaran..."
            : "Kirim Pendaftaran"}
        </button>
      </form>
    </section>
  );
}