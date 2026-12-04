
"use client";

import { useState } from "react";
import Link from "next/link";

export default function AdminLoginPage() {
  const [showPassword, setShowPassword] = useState(false);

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
        <form className="mt-9 space-y-6">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#26332e]">
              Email Administrator
            </label>

            <input
              type="email"
              placeholder="Masukkan email admin"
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
                className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3.5 pr-20 text-sm outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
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
            Masuk ke Dashboard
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
