
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SecurityPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    async function checkUser() {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        router.replace("/anggota/login");
        return;
      }

      setEmail(user.email || "");
      setLoading(false);
    }

    checkUser();
  }, [supabase, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setErrorMessage("Semua kolom wajib diisi.");
      return;
    }

    // Minimal 8 karakter.
    if (newPassword.length < 8) {
      setErrorMessage("Password baru minimal 8 karakter.");
      return;
    }

    // Minimal 1 huruf besar.
    if (!/[A-Z]/.test(newPassword)) {
      setErrorMessage(
        "Password baru wajib memiliki minimal 1 huruf besar (A-Z)."
      );
      return;
    }

    // Minimal 1 angka.
    if (!/[0-9]/.test(newPassword)) {
      setErrorMessage(
        "Password baru wajib memiliki minimal 1 angka (0-9)."
      );
      return;
    }

    // Minimal 1 simbol.
    if (!/[^A-Za-z0-9]/.test(newPassword)) {
      setErrorMessage(
        "Password baru wajib memiliki minimal 1 simbol, seperti ! @ # $ %."
      );
      return;
    }

    if (newPassword === currentPassword) {
      setErrorMessage(
        "Password baru harus berbeda dari password saat ini."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Konfirmasi password baru tidak cocok.");
      return;
    }

    if (!email) {
      setErrorMessage(
        "Email akun tidak ditemukan. Silakan login kembali."
      );
      return;
    }

    setSaving(true);

    try {
      // Verifikasi password saat ini.
      const { error: signInError } =
        await supabase.auth.signInWithPassword({
          email,
          password: currentPassword,
        });

      if (signInError) {
        setErrorMessage(
          "Password saat ini yang kamu masukkan salah."
        );
        return;
      }

      // Perbarui password melalui Supabase Auth.
      const { error: updateError } =
        await supabase.auth.updateUser({
          password: newPassword,
        });

      if (updateError) {
        setErrorMessage(
          updateError.message ||
            "Password gagal diperbarui. Silakan coba kembali."
        );
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setSuccessMessage("Password berhasil diperbarui.");
    } catch {
      setErrorMessage(
        "Terjadi kesalahan. Silakan coba kembali beberapa saat lagi."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F7F2]">
        <p className="text-sm font-medium text-[#6B756F]">
          Memuat halaman keamanan akun...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F7F2]">
      {/* HEADER */}
      <header className="border-b border-[#E8EAE5] bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B18D42]">
              PORTAL ANGGOTA
            </p>

            <h1 className="mt-1 text-lg font-bold text-[#153F32]">
              Keamanan Akun
            </h1>
          </div>

          <Link
            href="/anggota/profil"
            className="rounded-lg border border-[#E8EAE5] px-4 py-2 text-sm font-semibold text-[#153F32] transition hover:bg-[#F7F7F2]"
          >
            Kembali
          </Link>
        </div>
      </header>

      {/* CONTENT */}
      <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <div className="mb-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B18D42]">
            PENGATURAN AKUN
          </p>

          <h2 className="mt-2 text-3xl font-bold text-[#153F32]">
            Ubah Password
          </h2>

          <p className="mt-3 text-sm leading-7 text-[#6B756F]">
            Perbarui password untuk menjaga keamanan akun anggota
            Yayasan Cakrawala Garda Indonesia.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8EAE5] bg-white p-6 shadow-sm sm:p-8">
          {/* ACCOUNT INFO */}
          <div className="mb-7 rounded-xl bg-[#F7F7F2] p-4">
            <p className="text-xs font-medium text-[#8A938D]">
              Akun yang sedang digunakan
            </p>

            <p className="mt-2 break-all text-sm font-semibold text-[#26332E]">
              {email}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* CURRENT PASSWORD */}
            <div>
              <label
                htmlFor="currentPassword"
                className="mb-2 block text-sm font-semibold text-[#26332E]"
              >
                Password Saat Ini
              </label>

              <input
                id="currentPassword"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) =>
                  setCurrentPassword(event.target.value)
                }
                placeholder="Masukkan password saat ini"
                required
                className="w-full rounded-xl border border-[#DDE2DC] bg-white px-4 py-3 text-sm text-[#26332E] outline-none transition placeholder:text-[#A0A8A2] focus:border-[#153F32] focus:ring-2 focus:ring-[#153F32]/10"
              />
            </div>

            {/* NEW PASSWORD */}
            <div>
              <label
                htmlFor="newPassword"
                className="mb-2 block text-sm font-semibold text-[#26332E]"
              >
                Password Baru
              </label>

              <input
                id="newPassword"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) =>
                  setNewPassword(event.target.value)
                }
                placeholder="Masukkan password baru"
                minLength={8}
                required
                className="w-full rounded-xl border border-[#DDE2DC] bg-white px-4 py-3 text-sm text-[#26332E] outline-none transition placeholder:text-[#A0A8A2] focus:border-[#153F32] focus:ring-2 focus:ring-[#153F32]/10"
              />

              <div className="mt-3 rounded-lg bg-[#F7F7F2] p-3">
                <p className="mb-2 text-xs font-semibold text-[#26332E]">
                  Ketentuan password:
                </p>

                <ul className="space-y-1 text-xs leading-5 text-[#6B756F]">
                  <li>• Minimal 8 karakter.</li>
                  <li>• Minimal 1 huruf besar (A-Z).</li>
                  <li>• Minimal 1 angka (0-9).</li>
                  <li>• Minimal 1 simbol (! @ # $ % &amp; *).</li>
                </ul>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-semibold text-[#26332E]"
              >
                Konfirmasi Password Baru
              </label>

              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                placeholder="Masukkan ulang password baru"
                minLength={8}
                required
                className="w-full rounded-xl border border-[#DDE2DC] bg-white px-4 py-3 text-sm text-[#26332E] outline-none transition placeholder:text-[#A0A8A2] focus:border-[#153F32] focus:ring-2 focus:ring-[#153F32]/10"
              />
            </div>

            {/* ERROR MESSAGE */}
            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {errorMessage}
              </div>
            )}

            {/* SUCCESS MESSAGE */}
            {successMessage && (
              <div
                role="status"
                className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
              >
                {successMessage}
              </div>
            )}

            {/* SUBMIT */}
            <div className="border-t border-[#E8EAE5] pt-5">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex w-full items-center justify-center rounded-xl bg-[#153F32] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#102F26] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {saving
                  ? "Menyimpan..."
                  : "Simpan Password Baru"}
              </button>

              <p className="mt-4 text-xs leading-6 text-[#8A938D]">
                Pastikan password baru mudah kamu ingat dan tidak
                digunakan pada akun lain.
              </p>
            </div>
          </form>
        </div>

        {/* SECURITY NOTE */}
        <div className="mt-6 flex gap-3 rounded-xl border border-[#E8EAE5] bg-white p-5">
          <span className="text-xl">🔒</span>

          <div>
            <p className="text-sm font-semibold text-[#153F32]">
              Informasi Keamanan
            </p>

            <p className="mt-1 text-xs leading-6 text-[#6B756F]">
              Password diproses melalui Supabase Authentication.
              Jangan membagikan password kepada siapa pun.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
