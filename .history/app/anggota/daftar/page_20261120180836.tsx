
"use client";

import { useState } from "react";
import Link from "next/link";

export default function DaftarAnggotaPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="flex flex-1 items-center justify-center bg-[#f7f7f2] px-5 py-16">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-2xl bg-white shadow-xl lg:grid-cols-[0.85fr_1.15fr]">

        {/* LEFT SIDE */}
        <div className="relative hidden overflow-hidden bg-[#153f32] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[35px] border-white/10" />
          <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full border-[35px] border-[#d8b76a]/20" />

          <div className="relative">
            <p className="text-sm font-bold uppercase tracking-[3px] text-[#d8b76a]">
              Bergabung Bersama Kami
            </p>

            <h1 className="mt-12 text-4xl font-bold leading-tight">
              Jadilah Bagian dari
              <span className="block text-[#d8b76a]">
                Perubahan Positif
              </span>
            </h1>

            <p className="mt-6 max-w-sm text-sm leading-8 text-white/75">
              Bersama Yayasan Cakrawala Garda Indonesia,
              mari membangun kepedulian, memperkuat solidaritas,
              dan memberikan manfaat nyata bagi masyarakat.
            </p>
          </div>

          <div className="relative border-t border-white/20 pt-6">
            <p className="text-xs text-white/60">
              Yayasan Cakrawala Garda Indonesia
            </p>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="p-8 sm:p-12">
          <Link
            href="/anggota/login"
            className="text-sm font-semibold text-[#6b756f] transition hover:text-[#153f32]"
          >
            ← Kembali ke Login
          </Link>

          <div className="mt-10">
            <p className="text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
              Registrasi Anggota
            </p>

            <h2 className="mt-4 text-3xl font-bold text-[#153f32]">
              Buat Akun Anggota
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#6b756f]">
              Lengkapi informasi berikut untuk mengajukan
              pendaftaran sebagai anggota yayasan.
            </p>
          </div>

          <form className="mt-9 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                Nama Lengkap
              </label>
              <input
                type="text"
                placeholder="Masukkan nama lengkap"
                className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3.5 text-sm outline-none focus:border-[#153f32]"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="nama@email.com"
                  className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3.5 text-sm outline-none focus:border-[#153f32]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                  Nomor WhatsApp
                </label>
                <input
                  type="tel"
                  placeholder="08xxxxxxxxxx"
                  className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3.5 text-sm outline-none focus:border-[#153f32]"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                Alamat Domisili
              </label>
              <textarea
                rows={3}
                placeholder="Masukkan alamat domisili"
                className="w-full resize-none rounded-lg border border-[#e5e8e2] px-4 py-3.5 text-sm outline-none focus:border-[#153f32]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Buat password"
                  className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3.5 pr-20 text-sm outline-none focus:border-[#153f32]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#6b756f]"
                >
                  {showPassword ? "Sembunyikan" : "Lihat"}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                Konfirmasi Password
              </label>
              <input
                type="password"
                placeholder="Ulangi password"
                className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3.5 text-sm outline-none focus:border-[#153f32]"
              />
            </div>

            <div className="rounded-xl border border-[#e5e8e2] bg-[#f7f7f2] p-5">
              <p className="text-sm font-bold text-[#153f32]">
                Informasi Pendaftaran
              </p>
              <p className="mt-2 text-xs leading-6 text-[#6b756f]">
                Pengajuan pendaftaran akan diperiksa oleh
                administrator. Akun anggota baru dapat digunakan
                setelah mendapatkan persetujuan dari pihak yayasan.
              </p>
            </div>

            <button
              type="button"
              disabled
              className="w-full cursor-not-allowed rounded-lg bg-[#153f32] px-6 py-4 text-sm font-bold text-white opacity-60"
            >
              Ajukan Pendaftaran
            </button>

            <p className="text-center text-sm text-[#6b756f]">
              Sudah memiliki akun?
              {" "}
              <Link
                href="/anggota/login"
                className="font-bold text-[#153f32] hover:text-[#b18b3e]"
              >
                Masuk di sini
              </Link>
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
