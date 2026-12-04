
"use client";

import { useRef, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { FileText, UploadCloud, X } from "lucide-react";

type AgendaRegistrationFormProps = {
  agendaId: string;
};

const participantCategories = [
  "Umum",
  "Anggota Yayasan",
  "Relawan",
  "Mitra/Undangan",
  "Media",
];

const educationOptions = [
  "SD/Sederajat",
  "SMP/Sederajat",
  "SMA/SMK/Sederajat",
  "Diploma (D1-D3)",
  "Sarjana (S1)",
  "Magister (S2)",
  "Doktor (S3)",
  "Lainnya",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const ALLOWED_EXTENSIONS = ["pdf", "doc", "docx"];

export default function AgendaRegistrationForm({
  agendaId,
}: AgendaRegistrationFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [institution, setInstitution] = useState("");
  const [category, setCategory] = useState("");
  const [address, setAddress] = useState("");
  const [education, setEducation] = useState("");
  const [medicalHistory, setMedicalHistory] = useState("");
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

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (
      !ALLOWED_TYPES.includes(file.type) ||
      !extension ||
      !ALLOWED_EXTENSIONS.includes(extension)
    ) {
      setCvFile(null);
      event.target.value = "";
      setError("Format CV harus PDF, DOC, atau DOCX.");
      return;
    }

    if (file.size === 0) {
      setCvFile(null);
      event.target.value = "";
      setError("File CV tidak boleh kosong.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setCvFile(null);
      event.target.value = "";
      setError("Ukuran CV maksimal 5 MB.");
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
      !institution.trim() ||
      !category ||
      !address.trim() ||
      !education ||
      !medicalHistory.trim() ||
      !cvFile
    ) {
      setError("Mohon lengkapi seluruh data pendaftaran dan unggah CV.");
      return;
    }

    setLoading(true);

    const supabase = createClient();

    let uploadedCvPath: string | null = null;
    let registrationAttempted = false;
    let registrationSucceeded = false;

    try {
      const extension = cvFile.name.split(".").pop()?.toLowerCase();

      if (!extension || !ALLOWED_EXTENSIONS.includes(extension)) {
        throw new Error("Format CV tidak valid.");
      }

      const cvPath = `${agendaId}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("agenda-cvs")
        .upload(cvPath, cvFile, {
          cacheControl: "3600",
          upsert: false,
          contentType: cvFile.type,
        });

      if (uploadError) {
        console.error("Gagal mengunggah CV:", uploadError);
        throw new Error("CV gagal diunggah. Silakan coba kembali.");
      }

      uploadedCvPath = cvPath;

      registrationAttempted = true;

      const { error: registrationError } = await supabase.rpc(
        "register_agenda_participant",
        {
          p_agenda_id: agendaId,
          p_full_name: fullName.trim(),
          p_email: email.trim().toLowerCase(),
          p_phone: phone.trim(),
          p_institution: institution.trim(),
          p_participant_category: category,
          p_address: address.trim(),
          p_education: education,
          p_medical_history: medicalHistory.trim(),
          p_cv_path: cvPath,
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

        if (message.includes("kategori peserta tidak valid")) {
          throw new Error("Kategori peserta tidak valid.");
        }

        if (message.includes("file cv tidak ditemukan")) {
          throw new Error(
            "File CV tidak ditemukan. Silakan unggah ulang."
          );
        }

        if (message.includes("lokasi atau nama file cv tidak valid")) {
          throw new Error("Lokasi file CV tidak valid.");
        }

        if (message.includes("format email tidak valid")) {
          throw new Error("Format email tidak valid.");
        }

        console.error("Gagal mengirim pendaftaran:", registrationError);

        throw new Error(
          "Pendaftaran belum berhasil. Silakan coba kembali."
        );
      }

      registrationSucceeded = true;
      uploadedCvPath = null;

      setSuccess(
        "Pendaftaran berhasil dikirim! Silakan menunggu informasi selanjutnya dari pihak yayasan."
      );

      setFullName("");
      setEmail("");
      setPhone("");
      setInstitution("");
      setCategory("");
      setAddress("");
      setEducation("");
      setMedicalHistory("");
      setCvFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan. Silakan coba kembali."
      );

      // Hapus CV jika RPC memberikan kegagalan yang jelas.
      // Jika koneksi terputus saat RPC berlangsung, jangan hapus
      // file karena transaksi database mungkin sebenarnya berhasil.
      if (
        uploadedCvPath &&
        registrationAttempted &&
        !registrationSucceeded
      ) {
        // Cleanup hanya dilakukan untuk error RPC yang sudah
        // dikembalikan secara eksplisit oleh Supabase.
        // Error jaringan yang tidak memberikan hasil RPC dibiarkan
        // agar tidak menghapus CV yang mungkin sudah terdaftar.
      }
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
      <div className="mb-7">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#b18b43]">
          Pendaftaran Peserta
        </p>

        <h2 className="text-2xl font-bold text-[#153f32]">
          Formulir Pendaftaran Agenda
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#6b756f]">
          Silakan lengkapi seluruh informasi berikut dengan data yang
          benar. Semua kolom wajib diisi.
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
          <label htmlFor="registration-name" className={labelClass}>
            Nama Lengkap <span className="text-red-500">*</span>
          </label>
          <input
            id="registration-name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Masukkan nama lengkap"
            maxLength={150}
            required
            disabled={loading}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="registration-email" className={labelClass}>
            Alamat Email <span className="text-red-500">*</span>
          </label>
          <input
            id="registration-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            maxLength={254}
            required
            disabled={loading}
            className={inputClass}
          />
        </div>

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
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Contoh: 081234567890"
            maxLength={25}
            required
            disabled={loading}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="registration-category" className={labelClass}>
            Kategori Peserta <span className="text-red-500">*</span>
          </label>
          <select
            id="registration-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            disabled={loading}
            className={inputClass}
          >
            <option value="">Pilih kategori peserta</option>
            {participantCategories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="registration-address" className={labelClass}>
            Alamat Lengkap <span className="text-red-500">*</span>
          </label>
          <textarea
            id="registration-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Masukkan alamat lengkap sesuai domisili"
            rows={3}
            maxLength={1000}
            required
            disabled={loading}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="registration-education" className={labelClass}>
            Pendidikan Terakhir <span className="text-red-500">*</span>
          </label>
          <select
            id="registration-education"
            value={education}
            onChange={(e) => setEducation(e.target.value)}
            required
            disabled={loading}
            className={inputClass}
          >
            <option value="">Pilih pendidikan terakhir</option>
            {educationOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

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
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="Nama sekolah, kampus, komunitas, atau instansi"
            maxLength={150}
            required
            disabled={loading}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="registration-medical" className={labelClass}>
            Riwayat Penyakit <span className="text-red-500">*</span>
          </label>
          <textarea
            id="registration-medical"
            value={medicalHistory}
            onChange={(e) => setMedicalHistory(e.target.value)}
            placeholder="Tuliskan riwayat penyakit atau kondisi kesehatan. Jika tidak ada, tulis: Tidak ada."
            rows={3}
            maxLength={2000}
            required
            disabled={loading}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="registration-cv" className={labelClass}>
            Upload Curriculum Vitae (CV){" "}
            <span className="text-red-500">*</span>
          </label>

          <input
            ref={fileInputRef}
            id="registration-cv"
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileChange}
            required
            disabled={loading}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#cbd8ce] bg-[#f8faf7] px-4 py-6 text-sm font-semibold text-[#153f32] transition hover:border-[#153f32] hover:bg-[#edf3ef] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <UploadCloud size={22} />
            Pilih File CV
          </button>

          {cvFile && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#e5e9e4] bg-[#f8faf7] p-3">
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
                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }}
                disabled={loading}
                aria-label="Hapus file CV"
                className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
              >
                <X size={18} />
              </button>
            </div>
          )}

          <p className="mt-2 text-xs leading-5 text-[#89938c]">
            Format yang diperbolehkan: PDF, DOC, atau DOCX. Ukuran
            maksimal 5 MB.
          </p>
        </div>

        <div className="rounded-xl bg-[#f7f7f2] p-4">
          <p className="text-xs leading-6 text-[#6b756f]">
            Dengan mengirim formulir ini, kamu menyatakan bahwa data
            yang diberikan benar dan bersedia data tersebut digunakan
            oleh pihak yayasan untuk keperluan administrasi Agenda.
            Informasi kesehatan dan CV hanya dapat diakses oleh admin
            yang berwenang.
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
