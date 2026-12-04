
"use client";

import { useState } from "react";
import Link from "next/link";

export default function LoginAnggotaPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="flex flex-1 items-center justify-center bg-[#f7f7f2] px-5 py-20">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-xl lg:grid-cols-2">

        {/* LEFT SIDE */}
        <div className="relative hidden overflow-hidden bg-[#153f32] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[35px] border-white/10" />
          <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full border-[35px] border-[#d8b76a]/20" />

          <div className="relative">
            <p className="text-sm font-bold uppercase tracking-[3px] text-[#d8b76a]">
              Cakrawala Garda Indonesia
            </p>

            <h1 className="mt-12 text-4xl font-bold leading-tight">
              Bersama Menjadi
              <span className="block text-[#d8b76a]">
                Bagian dari Perubahan
              </span>
            </h1>

            <p className="mt-6 max-w-sm text-sm leading-8 text-white/75">
              Bergabung dan ambil bagian dalam perjalanan
              membangun kepedulian, kemanusiaan, serta
              pemberdayaan masyarakat.
            </p>
          </div>

          <div className="relative border-t border-white/20 pt-6">
            <p className="text-xs text-white/60">
              Yayasan Cakrawala Garda Indonesia
            </p>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-14">
          <Link
            href="/"
            className="mb-10 text-sm font-semibold text-[#6b756f] transition hover:text-[#153f32]"
          >
            ← Kembali ke Beranda
          </Link>

          <div>
            <p className="text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
              Portal Anggota
            </p>

            <h2 className="mt-4 text-3xl font-bold text-[#153f32]">
              Selamat Datang!
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#6b756f]">
              Silakan masuk menggunakan akun anggota
              yang telah terdaftar dan disetujui.
            </p>
          </div>

          <form className="mt-9 space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                Email
              </label>

              <input
                type="email"
                placeholder="Masukkan email Anda"
                className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3.5 text-sm outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan password"
                  className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3.5 pr-16 text-sm outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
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

            <button
              type="button"
              disabled
              className="w-full cursor-not-allowed rounded-lg bg-[#153f32] px-6 py-4 text-sm font-bold text-white opacity-60"
            >
              Masuk ke Portal Anggota
            </button>

            <p className="text-center text-sm text-[#6b756f]">
              Belum memiliki akun?
              {" "}
              <Link
                href="/anggota/daftar"
                className="font-bold text-[#153f32] hover:text-[#b18b3e]"
              >
                Daftar Sekarang
              </Link>
            </p>
          </form>

          <p className="mt-10 text-center text-xs leading-6 text-[#9aa39c]">
            Akses portal hanya tersedia bagi anggota yang
            telah melalui proses persetujuan yayasan.
          </p>
        </div>
      </div>
    </main>
  );
}
