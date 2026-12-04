
"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { FileText, UploadCloud, X, UserRoundCheck } from "lucide-react";

type AgendaRegistrationFormProps = {
  agendaId: string;
};

const participantCategories = [
  "Umum",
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

type MemberStatus = "checking" | "member" | "public" | "error";

// Menyamakan format pendidikan dari database dengan pilihan formulir.
function normalizeEducation(value: string | null | undefined): string {
  if (!value?.trim()) return "";

  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[–—]/g, "-");

  const educationMap: Record<string, string> = {
    // SD
    sd: "SD/Sederajat",
    "sd/sederajat": "SD/Sederajat",
    "sekolah dasar": "SD/Sederajat",

    // SMP
    smp: "SMP/Sederajat",
    sltp: "SMP/Sederajat",
    "smp/sederajat": "SMP/Sederajat",
    "sekolah menengah pertama": "SMP/Sederajat",

    // SMA / SMK
    sma: "SMA/SMK/Sederajat",
    smu: "SMA/SMK/Sederajat",
    smk: "SMA/SMK/Sederajat",
    smea: "SMA/SMK/Sederajat",
    "sma/smk": "SMA/SMK/Sederajat",
    "sma/smk/sederajat": "SMA/SMK/Sederajat",
    "sma sederajat": "SMA/SMK/Sederajat",
    "smk sederajat": "SMA/SMK/Sederajat",
    "sekolah menengah atas": "SMA/SMK/Sederajat",
    "sekolah menengah umum": "SMA/SMK/Sederajat",
    "sekolah menengah kejuruan": "SMA/SMK/Sederajat",

    // Diploma D1-D3
    d1: "Diploma (D1-D3)",
    d2: "Diploma (D1-D3)",
    d3: "Diploma (D1-D3)",
    "d-1": "Diploma (D1-D3)",
    "d-2": "Diploma (D1-D3)",
    "d-3": "Diploma (D1-D3)",
    "d1-d3": "Diploma (D1-D3)",
    diploma: "Diploma (D1-D3)",
    "diploma 1": "Diploma (D1-D3)",
    "diploma 2": "Diploma (D1-D3)",
    "diploma 3": "Diploma (D1-D3)",
    "diploma i": "Diploma (D1-D3)",
    "diploma ii": "Diploma (D1-D3)",
    "diploma iii": "Diploma (D1-D3)",
    "diploma (d1-d3)": "Diploma (D1-D3)",

    // Sarjana S1 dan D4
    d4: "Sarjana (S1)",
    "d-4": "Sarjana (S1)",
    "diploma 4": "Sarjana (S1)",
    "diploma iv": "Sarjana (S1)",
    "d4/s1": "Sarjana (S1)",
    "d-4/s1": "Sarjana (S1)",
    s1: "Sarjana (S1)",
    "s-1": "Sarjana (S1)",
    sarjana: "Sarjana (S1)",
    "sarjana (s1)": "Sarjana (S1)",
    "strata 1": "Sarjana (S1)",
    "strata satu": "Sarjana (S1)",

    // Magister S2
    s2: "Magister (S2)",
    "s-2": "Magister (S2)",
    magister: "Magister (S2)",
    "magister (s2)": "Magister (S2)",
    "strata 2": "Magister (S2)",
    "strata dua": "Magister (S2)",

    // Doktor S3
    s3: "Doktor (S3)",
    "s-3": "Doktor (S3)",
    doktor: "Doktor (S3)",
    "doktor (s3)": "Doktor (S3)",
    "strata 3": "Doktor (S3)",
    "strata tiga": "Doktor (S3)",

    // Lainnya
    lainnya: "Lainnya",
    lain: "Lainnya",
  };

  if (educationMap[normalized]) {
    return educationMap[normalized];
  }

  const exactMatch = educationOptions.find(
    (option) => option.toLowerCase() === normalized
  );

  if (exactMatch) {
    return exactMatch;
  }

  // Menangani data lama yang menyertakan nama jurusan.
  if (/^(sd|sekolah dasar)(\s|\(|$)/.test(normalized)) {
    return "SD/Sederajat";
  }

  if (/^(smp|sltp|sekolah menengah pertama)(\s|\(|$)/.test(normalized)) {
    return "SMP/Sederajat";
  }

  if (
    /^(sma|smu|smk|smea|sekolah menengah atas|sekolah menengah umum|sekolah menengah kejuruan)(\s|\(|$)/.test(
      normalized
    )
  ) {
    return "SMA/SMK/Sederajat";
  }

  if (
    /^(d4|d-4|diploma 4|diploma iv|d4\/s1|d-4\/s1)(\s|\(|$)/.test(
      normalized
    )
  ) {
    return "Sarjana (S1)";
  }

  if (/^(s1|s-1|strata 1|strata satu|sarjana)(\s|\(|$)/.test(normalized)) {
    return "Sarjana (S1)";
  }

  if (/^(s2|s-2|strata 2|strata dua|magister)(\s|\(|$)/.test(normalized)) {
    return "Magister (S2)";
  }

  if (/^(s3|s-3|strata 3|strata tiga|doktor)(\s|\(|$)/.test(normalized)) {
    return "Doktor (S3)";
  }

  if (
    /^(d1|d2|d3|d-1|d-2|d-3|diploma)(\s|\(|$)/.test(normalized)
  ) {
    return "Diploma (D1-D3)";
  }

  return "Lainnya";
}

export default function AgendaRegistrationForm({
  agendaId,
}: AgendaRegistrationFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [memberStatus, setMemberStatus] =
    useState<MemberStatus>("checking");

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

  // Memeriksa sesi login dan status keanggotaan.
  useEffect(() => {
    let active = true;

    async function checkMembership() {
      try {
        const supabase = createClient();

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) {
          throw authError;
        }

        if (!user) {
          if (active) setMemberStatus("public");
          return;
        }

        const { data: membership, error: membershipError } =
          await supabase
            .from("membership_applications")
            .select(
              "user_id, full_name, phone, address, education, institution, status"
            )
            .eq("user_id", user.id)
            .eq("status", "approved")
            .maybeSingle();

        if (membershipError) {
          throw membershipError;
        }

        if (!membership) {
          if (active) setMemberStatus("public");
          return;
        }

        const { data: profile, error: profileError } =
          await supabase
            .from("profiles")
            .select(
              "full_name, phone, address, education, institution"
            )
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) {
          throw profileError;
        }

        if (!active) return;

        setFullName(
          profile?.full_name?.trim() ||
            membership.full_name?.trim() ||
            ""
        );

        setEmail(user.email?.trim().toLowerCase() || "");

        setPhone(
          profile?.phone?.trim() ||
            membership.phone?.trim() ||
            ""
        );

        setAddress(
          profile?.address?.trim() ||
            membership.address?.trim() ||
            ""
        );

        const memberEducation =
          profile?.education?.trim() ||
          membership.education?.trim() ||
          "";

        setEducation(normalizeEducation(memberEducation));

        setInstitution(
          profile?.institution?.trim() ||
            membership.institution?.trim() ||
            ""
        );

        setCategory("Anggota Yayasan");
        setMemberStatus("member");
      } catch (err) {
        console.error("Pemeriksaan anggota:", err);

        if (active) {
          setMemberStatus("error");
          setError(
            "Gagal memeriksa status keanggotaan. Silakan muat ulang halaman."
          );
        }
      }
    }

    checkMembership();

    return () => {
      active = false;
    };
  }, []);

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

    if (memberStatus === "checking" || memberStatus === "error") {
      setError("Status keanggotaan belum dapat diverifikasi.");
      return;
    }

    const isMember = memberStatus === "member";

    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !institution.trim() ||
      !category ||
      !address.trim() ||
      !education ||
      !medicalHistory.trim()
    ) {
      setError("Mohon lengkapi seluruh data pendaftaran.");
      return;
    }

    if (!educationOptions.includes(education)) {
      setError("Pendidikan terakhir tidak valid.");
      return;
    }

    if (!isMember && !cvFile) {
      setError("Mohon unggah CV untuk melanjutkan pendaftaran.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("agendaId", agendaId);
      formData.append("fullName", fullName.trim());
      formData.append("email", email.trim().toLowerCase());
      formData.append("phone", phone.trim());
      formData.append("institution", institution.trim());
      formData.append("category", category);
      formData.append("address", address.trim());
      formData.append("education", education);
      formData.append("medicalHistory", medicalHistory.trim());

      if (isMember) {
        formData.append("memberRegistration", "true");
      } else if (cvFile) {
        formData.append("cvFile", cvFile);
      }

      const response = await fetch("/api/agenda/register", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const message = String(result.message || "").toLowerCase();

        // Duplikasi harus diperiksa sebelum pengecekan email.
        if (
          message.includes("sudah terdaftar") ||
          message.includes("terdaftar pada agenda") ||
          message.includes("duplicate key") ||
          message.includes("unique constraint") ||
          message.includes("already exists")
        ) {
          throw new Error(
            "Kamu sudah terdaftar pada agenda ini. Silakan tunggu proses persetujuan administrator."
          );
        }

        if (message.includes("kuota")) {
          throw new Error(
            "Maaf, kuota pendaftaran agenda ini sudah penuh."
          );
        }

        if (
          message.includes("agenda tidak ditemukan") ||
          message.includes("belum dipublikasikan") ||
          message.includes("tidak tersedia")
        ) {
          throw new Error(
            "Agenda ini tidak tersedia untuk pendaftaran."
          );
        }

        if (
          message.includes("keanggotaan") ||
          message.includes("anggota")
        ) {
          throw new Error(
            result.message ||
              "Status keanggotaan tidak dapat diverifikasi. Silakan hubungi administrator."
          );
        }

        if (
          message.includes("file cv") ||
          message.includes("format cv") ||
          message.includes("unggah cv")
        ) {
          throw new Error(result.message || "File CV tidak valid.");
        }

        // Hanya pesan kesalahan email yang benar-benar terkait format email.
        if (
          message.includes("format email tidak valid") ||
          message.includes("email tidak valid")
        ) {
          throw new Error("Format email tidak valid.");
        }

        throw new Error(
          result.message ||
            "Pendaftaran belum berhasil. Silakan coba kembali."
        );
      }

      setSuccess(
        "Pendaftaran berhasil dikirim! Silakan menunggu informasi selanjutnya dari pihak yayasan."
      );

      setMedicalHistory("");
      setCvFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      if (!isMember) {
        setFullName("");
        setEmail("");
        setPhone("");
        setInstitution("");
        setCategory("");
        setAddress("");
        setEducation("");
      }
    } catch (err) {
      console.error("Pendaftaran agenda:", err);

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
    "w-full rounded-xl border border-[#dce3dd] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#9aa49d] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10 disabled:cursor-not-allowed disabled:opacity-70";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#26332e]";

  const isMember = memberStatus === "member";
  const isChecking = memberStatus === "checking";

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
          Silakan lengkapi informasi berikut dengan data yang benar.
        </p>
      </div>

      {isChecking && (
        <div className="mb-5 rounded-xl border border-[#dce3dd] bg-[#f8faf7] px-4 py-3 text-sm text-[#52645a]">
          Memeriksa status akun dan keanggotaan...
        </div>
      )}

      {isMember && (
        <div className="mb-5 flex gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
          <UserRoundCheck
            size={22}
            className="mt-0.5 shrink-0 text-green-700"
          />
          <div>
            <p className="text-sm font-semibold text-green-800">
              Anggota Yayasan Terverifikasi
            </p>
            <p className="mt-1 text-xs leading-5 text-green-700">
              Identitas diambil dari data keanggotaan. Kamu tidak perlu
              mengisi ulang identitas atau mengunggah CV yang sudah
              tersimpan di yayasan.
            </p>
          </div>
        </div>
      )}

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
            disabled={loading || isMember || isChecking}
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
            disabled={loading || isMember || isChecking}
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
            disabled={loading || isMember || isChecking}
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
            disabled={loading || isMember || isChecking}
            className={inputClass}
          >
            <option value="">Pilih kategori peserta</option>
            {isMember ? (
              <option value="Anggota Yayasan">Anggota Yayasan</option>
            ) : (
              participantCategories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))
            )}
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
            disabled={loading || isMember || isChecking}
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
            disabled={loading || isMember || isChecking}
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
            disabled={loading || isMember || isChecking}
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
            disabled={loading || isChecking}
            className={inputClass}
          />
        </div>

        {!isMember && (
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
              disabled={loading || isChecking}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading || isChecking}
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
        )}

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
          disabled={loading || isChecking || memberStatus === "error"}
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
