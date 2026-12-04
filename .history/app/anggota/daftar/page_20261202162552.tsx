
"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AnggotaDaftarPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [checkingSession, setCheckingSession] = useState(true);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    reason: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Periksa sesi login ketika halaman pertama kali dibuka
  useEffect(() => {
    let isMounted = true;

    async function checkExistingSession() {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          return;
        }

        // Ambil status keanggotaan terbaru
        const { data: application, error: applicationError } = await supabase
          .from("membership_applications")
          .select("status")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (applicationError) {
          console.error(
            "Gagal memeriksa status keanggotaan:",
            applicationError
          );

          await supabase.auth.signOut();

          if (isMounted) {
            setErrorMessage(
              "Gagal memeriksa sesi akun. Silakan coba kembali."
            );
          }

          return;
        }

        // Anggota yang sudah disetujui tidak boleh mendaftar kembali
        if (application?.status === "approved") {
          router.replace("/anggota/dashboard");
          router.refresh();
          return;
        }

        // Akhiri sesi jika status bukan approved
        await supabase.auth.signOut();
      } catch (error) {
        console.error("Pemeriksaan sesi anggota error:", error);

        await supabase.auth.signOut();

        if (isMounted) {
          setErrorMessage(
            "Terjadi kesalahan saat memeriksa sesi akun. Silakan coba kembali."
          );
        }
      } finally {
        if (isMounted) {
          setCheckingSession(false);
        }
      }
    }

    checkExistingSession();

    return () => {
      isMounted = false;
    };
  }, [supabase, router]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    const fullName = formData.fullName.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const address = formData.address.trim();
    const reason = formData.reason.trim();

    if (!fullName || !email || !phone || !address) {
      setErrorMessage("Mohon lengkapi seluruh data wajib.");
      return;
    }

    if (formData.password.length < 8) {
      setErrorMessage("Password minimal harus 8 karakter.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Konfirmasi password tidak sesuai.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: formData.password,
        options: {
          data: {
            full_name: fullName,
            phone,
            address,
            reason: reason || null,
          },
        },
      });

      if (error) {
        throw error;
      }

      if (!data.user) {
        throw new Error("Pendaftaran belum berhasil. Silakan coba kembali.");
      }

      setFormData({
        fullName: "",
        email: "",
        phone: "",
        address: "",
        reason: "",
        password: "",
        confirmPassword: "",
      });

      if (data.session) {
        setSuccessMessage(
          "Akun berhasil dibuat dan pengajuan keanggotaan kamu sedang menunggu persetujuan admin. Silakan masuk melalui halaman login anggota."
        );
      } else {
        setSuccessMessage(
          "Pendaftaran berhasil dikirim. Silakan periksa email untuk melakukan konfirmasi akun. Setelah itu, pengajuan keanggotaan kamu akan menunggu persetujuan admin."
        );
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat melakukan pendaftaran.";

      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#26332E] outline-none transition placeholder:text-gray-400 focus:border-[#153F32] focus:ring-2 focus:ring-[#153F32]/10";

  // Tampilkan loading selama pemeriksaan sesi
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
      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-2">

        {/* PANEL INFORMASI */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#153F32] p-10 text-white lg:flex xl:p-14">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border border-white/10" />

          <div className="relative z-10">
            <div className="relative mb-10 h-20 w-20">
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
              Bersama Yayasan Cakrawala Garda Indonesia, mari membangun
              kepedulian, memperluas kesempatan, dan menciptakan dampak positif
              bagi masyarakat.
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

        {/* FORM REGISTRASI */}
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
              Lengkapi formulir berikut untuk mengajukan pendaftaran sebagai
              anggota yayasan.
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4"
            >
              <p className="font-semibold text-green-800">
                Pendaftaran berhasil!
              </p>
              <p className="mt-2 text-sm leading-6 text-green-700">
                {successMessage}
              </p>

              <Link
                href="/anggota/login"
                className="mt-4 inline-flex rounded-lg bg-[#153F32] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#102F26]"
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
                  htmlFor="reason"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Alasan Bergabung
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
              </div>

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
                  Setiap pengajuan keanggotaan akan ditinjau oleh administrator.
                  Akun anggota hanya dapat mengakses portal anggota setelah
                  pengajuan disetujui.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#153F32] px-5 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#102F26] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Memproses Pendaftaran..." : "Daftar Sekarang"}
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
