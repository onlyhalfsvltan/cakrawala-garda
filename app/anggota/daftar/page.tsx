
"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AlertTriangle, X, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function AnggotaDaftarPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [checkingSession, setCheckingSession] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [cvFile, setCvFile] = useState<File | null>(null);
  const [ktpFile, setKtpFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    education: "",
    institution: "",
    reason: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  // Menampilkan popup kesalahan dan mengarahkan perhatian pengguna
  const showError = (message: string) => {
    setErrorMessage(message);
    setShowErrorAlert(true);
  };

  // Memeriksa sesi akun yang sudah login
  useEffect(() => {
    let isMounted = true;

    async function checkExistingSession() {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) return;

        const { data: application, error: applicationError } =
          await supabase
            .from("membership_applications")
            .select("status")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (applicationError) {
          console.error(applicationError);
          await supabase.auth.signOut();

          if (isMounted) {
            showError(
              "Gagal memeriksa sesi akun. Silakan coba kembali."
            );
          }
          return;
        }

        if (application?.status === "approved") {
          router.replace("/anggota/dashboard");
          router.refresh();
          return;
        }

        await supabase.auth.signOut();
      } catch (error) {
        console.error(error);
        await supabase.auth.signOut();

        if (isMounted) {
          showError(
            "Terjadi kesalahan saat memeriksa sesi akun."
          );
        }
      } finally {
        if (isMounted) {
          setCheckingSession(false);
        }
      }
    }

    void checkExistingSession();

    return () => {
      isMounted = false;
    };
  }, [supabase, router]);

  const handleChange = (
    e: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (errorMessage) {
      setErrorMessage("");
      setShowErrorAlert(false);
    }
  };

  // Validasi file CV
  const handleCvChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;

    setErrorMessage("");
    setShowErrorAlert(false);
    setCvFile(null);

    if (!file) return;

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      showError("CV harus menggunakan format PDF.");
      e.target.value = "";
      return;
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      showError(
        "Ukuran CV harus lebih dari 0 dan maksimal 5 MB."
      );
      e.target.value = "";
      return;
    }

    setCvFile(file);
  };

  // Validasi file KTP
  const handleKtpChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;

    setErrorMessage("");
    setShowErrorAlert(false);
    setKtpFile(null);

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf",
    ];

    const allowedExtensions = [".jpg", ".jpeg", ".png", ".pdf"];

    const fileName = file.name.toLowerCase();
    const hasAllowedExtension = allowedExtensions.some((extension) =>
      fileName.endsWith(extension)
    );

    if (
      !allowedTypes.includes(file.type) ||
      !hasAllowedExtension
    ) {
      showError(
        "KTP harus menggunakan format JPG, JPEG, PNG, atau PDF."
      );
      e.target.value = "";
      return;
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      showError(
        "Ukuran KTP harus lebih dari 0 dan maksimal 5 MB."
      );
      e.target.value = "";
      return;
    }

    setKtpFile(file);
  };

  // Validasi persyaratan password
  const passwordRequirements = {
    minLength: formData.password.length >= 8,
    uppercase: /[A-Z]/.test(formData.password),
    number: /[0-9]/.test(formData.password),
    symbol: /[^A-Za-z0-9]/.test(formData.password),
  };

  // Proses pendaftaran anggota
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");
    setShowErrorAlert(false);

    const fullName = formData.fullName.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const address = formData.address.trim();
    const education = formData.education.trim();
    const institution = formData.institution.trim();
    const reason = formData.reason.trim();

    if (
      !fullName ||
      !email ||
      !phone ||
      !address ||
      !education ||
      !institution ||
      !cvFile ||
      !ktpFile
    ) {
      showError(
        "Mohon lengkapi seluruh data wajib, termasuk CV dan KTP."
      );
      return;
    }

    if (formData.password.length < 8) {
      showError("Password minimal harus 8 karakter.");
      return;
    }

    if (!/[A-Z]/.test(formData.password)) {
      showError(
        "Password wajib memiliki minimal 1 huruf besar (A-Z)."
      );
      return;
    }

    if (!/[0-9]/.test(formData.password)) {
      showError(
        "Password wajib memiliki minimal 1 angka (0-9)."
      );
      return;
    }

    if (!/[^A-Za-z0-9]/.test(formData.password)) {
      showError(
        "Password wajib memiliki minimal 1 simbol, seperti !, @, #, atau $."
      );
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      showError("Konfirmasi password tidak sesuai.");
      return;
    }

    setLoading(true);

    try {
      /*
       * LANGKAH 1:
       * Upload CV dan KTP melalui API server.
       */
      const uploadFormData = new FormData();

      uploadFormData.append("cv", cvFile);
      uploadFormData.append("ktp", ktpFile);

      const uploadResponse = await fetch(
        "/api/anggota/upload-cv",
        {
          method: "POST",
          body: uploadFormData,
        }
      );

      const uploadResult = await uploadResponse.json();

      if (
        !uploadResponse.ok ||
        !uploadResult.cvPath ||
        !uploadResult.ktpPath
      ) {
        throw new Error(
          uploadResult.error ||
            "Gagal mengunggah CV dan KTP."
        );
      }

      /*
       * LANGKAH 2:
       * Membuat akun Supabase Auth.
       */
      const { data, error } = await supabase.auth.signUp({
        email,
        password: formData.password,
        options: {
          data: {
            full_name: fullName,
            phone,
            address,
            education,
            institution,
            reason: reason || null,
            cv_url: uploadResult.cvPath,
            ktp_url: uploadResult.ktpPath,
          },
        },
      });

      if (error) {
        throw error;
      }

      if (!data.user) {
        throw new Error("Pendaftaran akun gagal.");
      }

      if (
        data.user.identities &&
        data.user.identities.length === 0
      ) {
        throw new Error(
          "Email tersebut sudah terdaftar. Silakan gunakan email lain atau masuk ke akun yang sudah ada."
        );
      }

      /*
       * LANGKAH 3:
       * Menampilkan pesan keberhasilan.
       */
      if (data.session) {
        setSuccessMessage(
          "Pendaftaran anggota berhasil dikirim. Data, CV, dan KTP kamu sudah tersimpan. Pengajuan keanggotaan sedang menunggu persetujuan administrator."
        );
      } else {
        setSuccessMessage(
          "Pendaftaran akun berhasil. Silakan periksa email kamu untuk melakukan konfirmasi. CV dan KTP telah diunggah dan pengajuan keanggotaan akan menunggu persetujuan administrator."
        );
      }

      setFormData({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        education: "",
        institution: "",
        reason: "",
        password: "",
        confirmPassword: "",
      });

      setCvFile(null);
      setKtpFile(null);

      const cvInput = document.getElementById(
        "cv"
      ) as HTMLInputElement | null;

      const ktpInput = document.getElementById(
        "ktp"
      ) as HTMLInputElement | null;

      if (cvInput) cvInput.value = "";
      if (ktpInput) ktpInput.value = "";
    } catch (error: unknown) {
      console.error("Registrasi anggota gagal:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat melakukan pendaftaran.";

      showError(message);

      // Mengarahkan pengguna ke bagian atas formulir
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#26332E] outline-none transition placeholder:text-gray-400 focus:border-[#153F32] focus:ring-2 focus:ring-[#153F32]/10";

  if (checkingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F7F2] px-5">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#153F32]/20 border-t-[#153F32]" />
          <p className="mt-4 text-sm font-medium text-[#6B756F]">
            Memeriksa sesi akun...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F7F2] px-4 py-10 sm:px-6">

      {/* POPUP ERROR */}
      {showErrorAlert && errorMessage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-5 py-8 backdrop-blur-sm"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="registration-error-title"
          aria-describedby="registration-error-description"
        >
          <div className="relative w-full max-w-md animate-in fade-in zoom-in-95 duration-200 rounded-2xl border border-red-200 bg-white p-6 shadow-2xl sm:p-8">

            <button
              type="button"
              onClick={() => setShowErrorAlert(false)}
              aria-label="Tutup pemberitahuan"
              className="absolute right-4 top-4 rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            >
              <X size={20} />
            </button>

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <AlertTriangle
                size={32}
                className="text-red-600"
              />
            </div>

            <div className="mt-5 text-center">
              <h3
                id="registration-error-title"
                className="text-xl font-bold text-red-700 sm:text-2xl"
              >
                Pendaftaran Gagal!
              </h3>

              <p
                id="registration-error-description"
                className="mt-3 text-sm leading-7 text-gray-600"
              >
                Maaf, pendaftaran anggota belum berhasil diproses.
                Silakan periksa informasi berikut dan coba kembali.
              </p>

              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-left">
                <p className="text-xs font-bold uppercase tracking-wide text-red-700">
                  Penyebab kegagalan
                </p>

                <p className="mt-2 break-words text-sm leading-6 text-red-800">
                  {errorMessage}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowErrorAlert(false)}
                className="mt-6 w-full rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
              >
                Mengerti, Periksa Kembali
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-2">

        {/* Panel kiri */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#153F32] p-10 text-white lg:flex xl:p-14">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border border-white/10" />

          <div className="relative z-10">
            <div className="relative mx-auto mb-10 h-24 w-24">
              <Image
                src="/images/ycgi.png"
                alt="Logo Yayasan Cakrawala Garda Indonesia"
                fill
                priority
                className="object-contain"
              />
            </div>

            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-[#D8B76A]">
              Bergabung Bersama Kami
            </p>

            <h1 className="max-w-md text-4xl font-bold leading-tight xl:text-5xl">
              Jadilah Bagian dari Perubahan Positif
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-white/75">
              Bersama Yayasan Cakrawala Garda Indonesia, mari
              membangun kepedulian, memperluas kesempatan, dan
              menciptakan dampak positif bagi masyarakat.
            </p>
          </div>

          <div className="relative z-10 border-t border-white/15 pt-6">
            <p className="text-sm text-white/60">
              Yayasan Cakrawala Garda Indonesia
            </p>
            <p className="mt-1 text-xs text-white/40">
              Bersama Membangun Masa Depan yang Lebih Baik
            </p>
          </div>
        </div>

        {/* Form registrasi */}
        <div className="px-6 py-10 sm:px-10 lg:px-12 xl:px-14">
          <div className="mb-8">
            <Link
              href="/anggota/login"
              className="text-sm font-medium text-[#153F32] transition hover:text-[#D8B76A]"
            >
              ← Kembali ke Login
            </Link>

            <p className="mt-8 text-sm font-semibold uppercase tracking-widest text-[#B28F43]">
              Portal Anggota
            </p>

            <h2 className="mt-2 text-3xl font-bold text-[#153F32]">
              Registrasi Anggota
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Lengkapi formulir berikut untuk mengajukan
              pendaftaran sebagai anggota yayasan.
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertTriangle
                size={20}
                className="mt-0.5 shrink-0"
              />
              <div>
                <p className="font-bold">
                  Pendaftaran belum berhasil
                </p>
                <p className="mt-1 leading-6">
                  {errorMessage}
                </p>
              </div>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2
                  size={20}
                  className="text-green-700"
                />
                <p className="font-semibold text-green-800">
                  Pendaftaran berhasil!
                </p>
              </div>

              <p className="mt-2 text-sm leading-6 text-green-700">
                {successMessage}
              </p>

              <Link
                href="/anggota/login"
                className="mt-4 inline-flex rounded-lg bg-[#153F32] px-5 py-2.5 text-sm font-semibold !text-white transition hover:bg-[#102F26] hover:!text-white"
              >
                Ke Halaman Login
              </Link>
            </div>
          )}

          {!successMessage && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Nama Lengkap *
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Masukkan nama lengkap"
                  className={inputClass}
                  autoComplete="name"
                  maxLength={100}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Email *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="nama@email.com"
                  className={inputClass}
                  autoComplete="email"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Nomor WhatsApp *
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="08xxxxxxxxxx"
                  className={inputClass}
                  autoComplete="tel"
                  maxLength={20}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="address"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Alamat Domisili *
                </label>
                <textarea
                  id="address"
                  name="address"
                  rows={3}
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Masukkan alamat domisili lengkap"
                  className={`${inputClass} resize-none`}
                  autoComplete="street-address"
                  maxLength={1000}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="education"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Pendidikan Terakhir *
                </label>
                <select
                  id="education"
                  name="education"
                  value={formData.education}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Pilih pendidikan terakhir</option>
                  <option value="SD">SD</option>
                  <option value="SMP">SMP</option>
                  <option value="SMA/SMK">SMA/SMK</option>
                  <option value="D1">Diploma 1</option>
                  <option value="D2">Diploma 2</option>
                  <option value="D3">Diploma 3</option>
                  <option value="D4/S1">D4/S1</option>
                  <option value="S2">S2</option>
                  <option value="S3">S3</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="institution"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Instansi *
                </label>
                <input
                  id="institution"
                  name="institution"
                  type="text"
                  value={formData.institution}
                  onChange={handleChange}
                  placeholder="Nama sekolah, universitas, atau instansi"
                  className={inputClass}
                  maxLength={150}
                  required
                />
              </div>

              {/* Upload CV */}
              <div>
                <label
                  htmlFor="cv"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Upload CV (PDF, maksimal 5 MB) *
                </label>

                <input
                  id="cv"
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleCvChange}
                  className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-[#153F32] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white`}
                  required
                />

                {cvFile && (
                  <p className="mt-2 break-all text-xs text-green-700">
                    File dipilih: {cvFile.name}
                  </p>
                )}

                <p className="mt-1 text-xs text-gray-400">
                  Format PDF dengan ukuran maksimal 5 MB.
                </p>
              </div>

              {/* Upload KTP */}
              <div>
                <label
                  htmlFor="ktp"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Upload KTP (JPG, JPEG, PNG, atau PDF, maksimal 5 MB) *
                </label>

                <input
                  id="ktp"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                  onChange={handleKtpChange}
                  className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-[#153F32] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white`}
                  required
                />

                {ktpFile && (
                  <p className="mt-2 break-all text-xs text-green-700">
                    File dipilih: {ktpFile.name}
                  </p>
                )}

                <p className="mt-1 text-xs leading-5 text-gray-400">
                  Unggah foto atau scan KTP yang jelas dan dapat dibaca.
                  Format JPG, JPEG, PNG, atau PDF dengan ukuran maksimal
                  5 MB. Dokumen KTP disimpan secara privat dan hanya
                  digunakan untuk keperluan verifikasi keanggotaan.
                </p>
              </div>

              <div>
                <label
                  htmlFor="reason"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Alasan Bergabung{" "}
                  <span className="ml-2 font-normal text-gray-400">
                    (Opsional)
                  </span>
                </label>
                <textarea
                  id="reason"
                  name="reason"
                  rows={3}
                  value={formData.reason}
                  onChange={handleChange}
                  placeholder="Ceritakan alasan kamu ingin bergabung..."
                  className={`${inputClass} resize-none`}
                  maxLength={2000}
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Password *
                </label>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Minimal 8 karakter"
                    className={`${inputClass} pr-20`}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#153F32] hover:text-[#B28F43]"
                  >
                    {showPassword ? "Sembunyikan" : "Lihat"}
                  </button>
                </div>

                <div className="mt-3 rounded-xl border border-gray-100 bg-[#F7F7F2] p-4">
                  <p className="mb-3 text-xs font-semibold text-[#153F32]">
                    Persyaratan Password:
                  </p>

                  <ul className="space-y-2 text-xs">
                    <li className={passwordRequirements.minLength ? "text-green-700" : "text-gray-500"}>
                      {passwordRequirements.minLength ? "✓" : "○"} Minimal 8 karakter
                    </li>

                    <li className={passwordRequirements.uppercase ? "text-green-700" : "text-gray-500"}>
                      {passwordRequirements.uppercase ? "✓" : "○"} Minimal 1 huruf besar (A-Z)
                    </li>

                    <li className={passwordRequirements.number ? "text-green-700" : "text-gray-500"}>
                      {passwordRequirements.number ? "✓" : "○"} Minimal 1 angka (0-9)
                    </li>

                    <li className={passwordRequirements.symbol ? "text-green-700" : "text-gray-500"}>
                      {passwordRequirements.symbol ? "✓" : "○"} Minimal 1 simbol (!@#$%&*)
                    </li>
                  </ul>
                </div>
              </div>

              {/* Konfirmasi Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Konfirmasi Password *
                </label>

                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Masukkan ulang password"
                    className={`${inputClass} pr-20`}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#153F32] hover:text-[#B28F43]"
                  >
                    {showConfirmPassword ? "Sembunyikan" : "Lihat"}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#D8B76A]/40 bg-[#FBF9F1] p-4">
                <p className="text-sm font-semibold text-[#153F32]">
                  Informasi Pendaftaran
                </p>
                <p className="mt-2 text-xs leading-6 text-gray-600">
                  Setiap pengajuan keanggotaan akan ditinjau oleh
                  administrator. Akun anggota hanya dapat mengakses
                  portal anggota setelah pengajuan disetujui.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#153F32] px-5 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#102F26] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? "Memproses Pendaftaran..."
                  : "Daftar Sekarang"}
              </button>
            </form>
          )}

          <p className="mt-8 text-center text-sm text-gray-500">
            Sudah memiliki akun?{" "}
            <Link
              href="/anggota/login"
              className="font-semibold text-[#153F32] hover:text-[#B28F43]"
            >
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
