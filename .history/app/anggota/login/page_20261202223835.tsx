
"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AnggotaLoginPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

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
        const { data: application, error: applicationError } =
          await supabase
            .from("membership_applications")
            .select("status")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (applicationError) {
          await supabase.auth.signOut();

          if (isMounted) {
            setErrorMessage(
              "Gagal memeriksa status keanggotaan. Silakan login kembali."
            );
          }

          return;
        }

        // Anggota yang sudah disetujui langsung menuju dashboard
        if (application?.status === "approved") {
          router.replace("/anggota/dashboard");
          router.refresh();
          return;
        }

        // Akhiri sesi jika status keanggotaan tidak valid
        await supabase.auth.signOut();

        if (!isMounted) return;

        if (!application) {
          setErrorMessage(
            "Data pendaftaran anggota tidak ditemukan. Silakan hubungi administrator."
          );
        } else if (application.status === "pending") {
          setErrorMessage(
            "Pendaftaran Anda masih menunggu persetujuan administrator."
          );
        } else if (application.status === "rejected") {
          setErrorMessage(
            "Maaf, pendaftaran keanggotaan Anda belum disetujui. Silakan hubungi administrator."
          );
        } else {
          setErrorMessage(
            "Status keanggotaan tidak valid. Silakan hubungi administrator."
          );
        }
      } catch (error) {
        console.error("Pemeriksaan sesi anggota error:", error);

        await supabase.auth.signOut();

        if (isMounted) {
          setErrorMessage(
            "Gagal memeriksa sesi login. Silakan coba kembali."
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Email dan password wajib diisi.");
      return;
    }

    setLoading(true);

    try {
      // 1. Verifikasi akun melalui Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(
          error.message === "Invalid login credentials"
            ? "Email atau password yang Anda masukkan salah."
            : error.message
        );
        return;
      }

      if (!data.user) {
        setErrorMessage("Data akun tidak ditemukan.");
        return;
      }

      // 2. Ambil status pengajuan keanggotaan
      const { data: application, error: applicationError } =
        await supabase
          .from("membership_applications")
          .select("status")
          .eq("user_id", data.user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

      if (applicationError) {
        await supabase.auth.signOut();
        setErrorMessage(
          "Gagal memeriksa status keanggotaan. Silakan coba kembali."
        );
        return;
      }

      // 3. Pastikan pengguna memiliki data pengajuan
      if (!application) {
        await supabase.auth.signOut();
        setErrorMessage(
          "Data pendaftaran anggota tidak ditemukan. Silakan hubungi administrator."
        );
        return;
      }

      // 4. Periksa status persetujuan
      if (application.status === "pending") {
        await supabase.auth.signOut();
        setErrorMessage(
          "Pendaftaran Anda masih menunggu persetujuan administrator."
        );
        return;
      }

      if (application.status === "rejected") {
        await supabase.auth.signOut();
        setErrorMessage(
          "Maaf, pendaftaran keanggotaan Anda belum disetujui. Silakan hubungi administrator."
        );
        return;
      }

      if (application.status !== "approved") {
        await supabase.auth.signOut();
        setErrorMessage(
          "Status keanggotaan tidak valid. Silakan hubungi administrator."
        );
        return;
      }

      // 5. Login berhasil dan keanggotaan sudah disetujui
      router.replace("/anggota/dashboard");
      router.refresh();
    } catch (error) {
      console.error("Login anggota error:", error);
      await supabase.auth.signOut();
      setErrorMessage(
        "Terjadi kesalahan. Silakan coba beberapa saat lagi."
      );
    } finally {
      setLoading(false);
    }
  }

  // Tampilkan loading selama pemeriksaan sesi berlangsung
  if (checkingSession) {
    return (
      <main className="flex min-h-[calc(100vh-82px)] items-center justify-center bg-[#F7F7F2] px-5">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#153F32]/20 border-t-[#153F32]" />
          <p className="mt-4 text-sm font-medium text-[#6B756F]">
            Memeriksa sesi anggota...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-[calc(100vh-82px)] items-center justify-center bg-[#F7F7F2] px-5 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-2">

        {/* Panel Informasi */}
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#153F32] p-12 text-white lg:flex">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-white/10" />

          <div className="relative z-10">
            {/* Logo tanpa background tambahan */}
            <div className="mb-10 flex justify-center">
              <div className="relative h-20 w-20">
                <Image
                  src="/images/ycgi.png"
                  alt="Logo Yayasan Cakrawala Garda Indonesia"
                  fill
                  priority
                  sizes="80px"
                  className="object-contain"
                />
              </div>
            </div>

            <p className="mb-4 text-center text-xs font-semibold uppercase tracking-[0.2em] text-[#D8B76A]">
              Portal Anggota
            </p>

            <h1 className="whitespace-nowrap text-center text-[25px] font-bold leading-tight text-white">
              Selamat Datang Kembali
            </h1>

            <p className="mx-auto mt-6 max-w-sm text-center text-sm leading-7 text-white/75">
              Masuk ke portal anggota untuk mendapatkan informasi,
              mengikuti program, dan berpartisipasi dalam berbagai
              kegiatan Yayasan Cakrawala Garda Indonesia.
            </p>
          </div>

          <div className="relative z-10 border-t border-white/15 pt-6">
            <p className="text-center text-xs leading-6 text-white/60">
              Bersama membangun kepedulian, pemberdayaan, dan perubahan
              positif bagi masyarakat Indonesia.
            </p>
          </div>
        </section>

        {/* Form Login */}
        <section className="flex items-center justify-center px-7 py-12 sm:px-12">
          <div className="w-full max-w-md">

            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#6B756F] transition hover:text-[#153F32]"
            >
              <span aria-hidden="true">←</span>
              Kembali ke Beranda
            </Link>

            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-widest text-[#B18B42]">
                Portal Anggota
              </p>

              <h2 className="mt-3 text-3xl font-bold text-[#26332E]">
                Selamat Datang
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#6B756F]">
                Masukkan email dan password untuk masuk ke akun anggota Anda.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#26332E]"
                >
                  Alamat Email
                </label>

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-[#26332E] outline-none transition placeholder:text-gray-400 focus:border-[#153F32] focus:ring-2 focus:ring-[#153F32]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-[#26332E]"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Masukkan password"
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-16 text-sm text-[#26332E] outline-none transition placeholder:text-gray-400 focus:border-[#153F32] focus:ring-2 focus:ring-[#153F32]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#6B756F] transition hover:text-[#153F32]"
                  >
                    {showPassword ? "Sembunyikan" : "Lihat"}
                  </button>
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                >
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#153F32] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#102F26] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Memeriksa Akun..." : "Masuk ke Portal Anggota"}
              </button>
            </form>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs text-gray-400">
                Belum memiliki akun?
              </span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            <Link
              href="/anggota/daftar"
              className="block w-full rounded-xl border border-[#153F32] px-5 py-3.5 text-center text-sm font-semibold text-[#153F32] transition hover:bg-[#153F32] hover:text-white"
            >
              Daftar Menjadi Anggota
            </Link>

            <p className="mt-8 text-center text-xs leading-6 text-[#8A938E]">
              Portal ini hanya dapat diakses oleh anggota yang telah
              mendapatkan persetujuan administrator.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
