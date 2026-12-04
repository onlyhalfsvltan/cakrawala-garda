
"use client";

import { useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { FileText, UploadCloud, X } from "lucide-react";

type AgendaRegistrationFormProps = {
  agendaId: string;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export default function AgendaRegistrationForm({
  agendaId,
}: AgendaRegistrationFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [education, setEducation] = useState("");
  const [institution, setInstitution] = useState("");
  const [diseaseHistory, setDiseaseHistory] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setError("");

    const file = event.target.files?.[0];

    if (!file) {
      setCvFile(null);
      return;
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setError("Format CV harus PDF, DOC, atau DOCX.");
      event.target.value = "";
      setCvFile(null);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Ukuran CV maksimal 5 MB.");
      event.target.value = "";
      setCvFile(null);
      return;
    }

    setCvFile(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSuccess("");
    setError("");

    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !education.trim() ||
      !institution.trim() ||
      !diseaseHistory.trim() ||
      !cvFile
    ) {
      setError("Semua data wajib diisi, termasuk unggahan CV.");
      return;
    }

    if (!ALLOWED_FILE_TYPES.includes(cvFile.type)) {
      setError("Format CV harus PDF, DOC, atau DOCX.");
      return;
    }

    if (cvFile.size > MAX_FILE_SIZE) {
      setError("Ukuran CV maksimal 5 MB.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      // Upload CV ke bucket privat.
      const extension = cvFile.name.split(".").pop()?.toLowerCase() || "pdf";
      const filePath = `${agendaId}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("agenda-cvs")
        .upload(filePath, cvFile, {
          cacheControl: "3600",
          upsert: false,
          contentType: cvFile.type,
        });

      if (uploadError) {
        console.error("Gagal mengunggah CV:", uploadError);
        throw new Error(
          "CV gagal diunggah. Silakan periksa file dan coba kembali."
        );
      }

      // Simpan data pendaftaran melalui RPC.
      const { error: registrationError } = await supabase.rpc(
        "register_agenda_participant",
        {
          p_agenda_id: agendaId,
          p_full_name: fullName.trim(),
          p_email: email.trim().toLowerCase(),
          p_phone: phone.trim(),
          p_address: address.trim(),
          p_education: education.trim(),
          p_institution: institution.trim(),
          p_disease_history: diseaseHistory.trim(),
          p_cv_path: filePath,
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

        if (message.includes("semua data pendaftaran wajib diisi")) {
          throw new Error("Semua data pendaftaran wajib diisi.");
        }

        console.error(
          "Gagal menyimpan pendaftaran:",
          registrationError
        );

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
      setAddress("");
      setEducation("");
      setInstitution("");
      setDiseaseHistory("");
      setCvFile(null);

      const fileInput = document.getElementById(
        "registration-cv"
      ) as HTMLInputElement | null;

      if (fileInput) {
        fileInput.value = "";
      }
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

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#26332e]";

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
          Lengkapi seluruh informasi berikut untuk mendaftarkan diri
          sebagai peserta Agenda ini.
        </p>

        <p className="mt-3 text-xs text-[#89938c]">
          Kolom bertanda <span className="text-red-500">*</span> wajib diisi.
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
        {/* NAMA */}
        <div>
          <label htmlFor="registration-name" className={labelClass}>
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

        {/* EMAIL */}
        <div>
          <label htmlFor="registration-email" className={labelClass}>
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

        {/* TELEPON */}
        <div>
          <label htmlFor="registration-phone" className={labelClass}>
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

        {/* ALAMAT */}
        <div>
          <label htmlFor="registration-address" className={labelClass}>
            Alamat Lengkap <span className="text-red-500">*</span>
          </label>

          <textarea
            id="registration-address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="Masukkan alamat lengkap, termasuk RT/RW, kelurahan, kecamatan, kota, dan provinsi"
            maxLength={1000}
            rows={3}
            required
            disabled={loading}
            className={inputClass}
          />
        </div>

        {/* PENDIDIKAN */}
        <div>
          <label htmlFor="registration-education" className={labelClass}>
            Pendidikan Terakhir <span className="text-red-500">*</span>
          </label>

          <select
            id="registration-education"
            value={education}
            onChange={(event) => setEducation(event.target.value)}
            required
            disabled={loading}
            className={inputClass}
          >
            <option value="">Pilih pendidikan terakhir</option>
            <option value="SD / Sederajat">SD / Sederajat</option>
            <option value="SMP / Sederajat">SMP / Sederajat</option>
            <option value="SMA / SMK / Sederajat">SMA / SMK / Sederajat</option>
            <option value="Diploma (D1-D3)">Diploma (D1-D3)</option>
            <option value="Sarjana (S1)">Sarjana (S1)</option>
            <option value="Magister (S2)">Magister (S2)</option>
            <option value="Doktor (S3)">Doktor (S3)</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>

        {/* INSTANSI */}
        <div>
          <label htmlFor="registration-institution" className={labelClass}>
            Asal Instansi / Organisasi{" "}
            <span className="text-red-500">*</span>
          </label>

          <input
            id="registration-institution"
            type="text"
            autoComplete="organization"
            value={institution}
            onChange={(event) => setInstitution(event.target.value)}
            placeholder="Masukkan nama instansi, sekolah, kampus, atau organisasi"
            maxLength={200}
            required
            disabled={loading}
            className={inputClass}
          />
        </div>

        {/* RIWAYAT PENYAKIT */}
        <div>
          <label htmlFor="registration-disease" className={labelClass}>
            Riwayat Penyakit <span className="text-red-500">*</span>
          </label>

          <textarea
            id="registration-disease"
            value={diseaseHistory}
            onChange={(event) => setDiseaseHistory(event.target.value)}
            placeholder="Tuliskan riwayat penyakit atau kondisi kesehatan yang perlu diketahui. Jika tidak ada, tuliskan: Tidak ada."
            maxLength={2000}
            rows={3}
            required
            disabled={loading}
            className={inputClass}
          />

          <p className="mt-2 text-xs leading-5 text-[#89938c]">
            Jika tidak memiliki riwayat penyakit, silakan tuliskan
            &quot;Tidak ada&quot;.
          </p>
        </div>

        {/* UPLOAD CV */}
        <div>
          <label htmlFor="registration-cv" className={labelClass}>
            Upload CV <span className="text-red-500">*</span>
          </label>

          <label
            htmlFor="registration-cv"
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#cbd8ce] bg-[#f8faf7] px-5 py-8 text-center transition hover:border-[#153f32] hover:bg-[#f1f6f1]"
          >
            <UploadCloud size={30} className="mb-3 text-[#153f32]" />

            <span className="text-sm font-semibold text-[#153f32]">
              Klik untuk memilih file CV
            </span>

            <span className="mt-2 text-xs text-[#89938c]">
              PDF, DOC, atau DOCX (maksimal 5 MB)
            </span>

            <input
              id="registration-cv"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileChange}
              required
              disabled={loading}
              className="sr-only"
            />
          </label>

          {cvFile && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#e5e9e4] bg-white p-3">
              <div className="flex min-w-0 items-center gap-3">
                <FileText
                  size={22}
                  className="shrink-0 text-[#153f32]"
                />

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#26332e]">
                    {cvFile.name}
                  </p>
                  <p className="text-xs text-[#89938c]">
                    {(cvFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCvFile(null);
                  const fileInput = document.getElementById(
                    "registration-cv"
                  ) as HTMLInputElement | null;

                  if (fileInput) fileInput.value = "";
                }}
                disabled={loading}
                aria-label="Hapus file CV"
                className="shrink-0 rounded-lg p-2 text-red-500 transition hover:bg-red-50"
              >
                <X size={18} />
              </button>
            </div>
          )}
        </div>

        <div className="rounded-xl bg-[#f4f7f3] p-4">
          <p className="text-xs leading-6 text-[#6b756f]">
            Informasi pribadi, riwayat kesehatan, dan CV yang dikirimkan
            akan digunakan untuk keperluan administrasi dan pelaksanaan
            Agenda oleh pihak Yayasan Cakrawala Garda Indonesia.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center rounded-xl bg-[#153f32] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Mengirim Pendaftaran..." : "Kirim Pendaftaran"}
        </button>
      </form>
    </section>
  );
}
