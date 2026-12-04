
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Email dan password wajib diisi.");
      return;
    }

    setLoading(true);

    try {
      // 1. Login menggunakan Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw new Error("Email atau password yang kamu masukkan salah.");
      }

      const user = data.user;

      if (!user) {
        throw new Error("Data pengguna tidak ditemukan.");
      }

      // 2. Periksa role admin dan super_admin
      const { data: adminRole, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .in("role", ["admin", "super_admin"])
        .limit(1)
        .maybeSingle();

      if (roleError) {
        await supabase.auth.signOut();
        throw new Error("Gagal memeriksa hak akses administrator.");
      }

      // 3. Tolak akun yang bukan admin atau super_admin
      if (!adminRole) {
        await supabase.auth.signOut();

        throw new Error(
          "Akun ini tidak memiliki hak akses administrator."
        );
      }

      // 4. Arahkan ke dashboard
      router.replace("/admin/dashboard");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan. Silakan coba kembali."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[calc(100vh-82px)] flex-1 items-center justify-center bg-[#f7f7f2] px-5 py-16">
      <div className="w-full max-w-md rounded-2xl border border-[#e5e8e2] bg-white p-8 shadow-xl sm:p-10">

        {/* HEADER */}
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#153f32] text-2xl text-[#d8b76a]">
            ⚙
          </div>

          <p className="mt-7 text-xs font-bold uppercase tracking-[3px] text-[#b18b3e]">
            Administrator Portal
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#153f32]">
            Login Admin
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#6b756f]">
            Masuk untuk mengelola informasi, kegiatan,
            anggota, dan donasi yayasan.
          </p>
        </div>

        {/* FORM */}
        <form onSubmit={handleLogin} className="mt-9 space-y-6">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-[#26332e]"
            >
              Email Administrator
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email admin"
              autoComplete="username"
              required
              disabled={loading}
              className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3.5 text-sm outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10 disabled:bg-gray-100"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-[#26332e]"
            >
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                autoComplete="current-password"
                required
                disabled={loading}
                className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3.5 pr-24 text-sm outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10 disabled:bg-gray-100"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#6b756f] hover:text-[#153f32]"
              >
                {showPassword ? "Sembunyikan" : "Lihat"}
              </button>
            </div>
          </div>

          {/* ERROR MESSAGE */}
          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
            >
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#153f32] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Memeriksa akun..." : "Masuk ke Dashboard"}
          </button>
        </form>

        {/* FOOTER */}
        <div className="mt-8 border-t border-[#e5e8e2] pt-6 text-center">
          <p className="text-xs leading-6 text-[#8b968e]">
            Halaman ini khusus untuk administrator
            Yayasan Cakrawala Garda Indonesia.
          </p>

          <Link
            href="/"
            className="mt-5 inline-block text-sm font-semibold text-[#153f32] transition hover:text-[#b18b3e]"
          >
            ← Kembali ke Website
          </Link>
        </div>
      </div>
    </main>
  );
}
