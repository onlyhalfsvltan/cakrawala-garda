
"use client";

import { useState } from "react";
import Link from "next/link";

export default function MemberProfilePage() {
  const [formData, setFormData] = useState({
    name: "Nama Anggota",
    email: "anggota@email.com",
    phone: "081234567890",
    address: "Alamat anggota akan ditampilkan di sini",
    occupation: "Belum diisi",
    birthDate: "",
  });

  const [isEditing, setIsEditing] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsEditing(false);
  };

  const inputClass =
    "w-full rounded-lg border border-[#e5e8e2] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition focus:border-[#153f32]";

  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      <div className="container py-10">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr]">

          {/* SIDEBAR */}
          <aside className="h-fit rounded-2xl border border-[#e5e8e2] bg-white p-5">
            <div className="mb-7 border-b border-[#e5e8e2] pb-5">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#153f32] text-xl font-bold text-white">
                A
              </div>

              <h2 className="mt-3 font-bold text-[#153f32]">
                Nama Anggota
              </h2>

              <p className="mt-1 text-xs text-[#6b756f]">
                Anggota Yayasan
              </p>
            </div>

            <nav className="space-y-2 text-sm">
              <Link
                href="/anggota/dashboard"
                className="block rounded-lg px-4 py-3 text-[#6b756f] transition hover:bg-[#f7f7f2] hover:text-[#153f32]"
              >
                Dashboard
              </Link>

              <Link
                href="/anggota/profil"
                className="block rounded-lg bg-[#153f32] px-4 py-3 font-semibold text-white"
              >
                Profil Saya
              </Link>

              <Link
                href="/program"
                className="block rounded-lg px-4 py-3 text-[#6b756f] transition hover:bg-[#f7f7f2] hover:text-[#153f32]"
              >
                Program Yayasan
              </Link>

              <Link
                href="/kegiatan"
                className="block rounded-lg px-4 py-3 text-[#6b756f] transition hover:bg-[#f7f7f2] hover:text-[#153f32]"
              >
                Kegiatan
              </Link>

              <div className="my-4 border-t border-[#e5e8e2]" />

              <Link
                href="/anggota/login"
                className="block rounded-lg px-4 py-3 text-red-600 transition hover:bg-red-50"
              >
                Keluar
              </Link>
            </nav>
          </aside>

          {/* MAIN CONTENT */}
          <section className="space-y-6">

            {/* PAGE HEADER */}
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-[#b18d42]">
                Area Anggota
              </p>

              <h1 className="mt-2 text-3xl font-bold text-[#153f32]">
                Profil Saya
              </h1>

              <p className="mt-2 text-sm leading-7 text-[#6b756f]">
                Lihat dan kelola informasi pribadi yang terdaftar sebagai
                anggota Yayasan Cakrawala Garda Indonesia.
              </p>
            </div>

            {/* PROFILE CARD */}
            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-6 sm:p-8">
              <div className="flex flex-col gap-5 border-b border-[#e5e8e2] pb-6 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#153f32] text-3xl font-bold text-white">
                  A
                </div>

                <div className="flex-1">
                  <h2 className="text-xl font-bold text-[#153f32]">
                    {formData.name}
                  </h2>

                  <p className="mt-1 text-sm text-[#6b756f]">
                    {formData.email}
                  </p>

                  <span className="mt-3 inline-flex rounded-full bg-[#f5f0df] px-3 py-1 text-xs font-semibold text-[#92712d]">
                    Status: Menunggu Integrasi
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditing(!isEditing)}
                  className="rounded-lg border border-[#153f32] px-5 py-3 text-sm font-semibold text-[#153f32] transition hover:bg-[#153f32] hover:text-white"
                >
                  {isEditing ? "Batal Mengubah" : "Ubah Profil"}
                </button>
              </div>

              {/* PROFILE FORM */}
              <form onSubmit={handleSubmit} className="pt-7">
                <div className="mb-6">
                  <h3 className="font-bold text-[#153f32]">
                    Informasi Pribadi
                  </h3>
                  <p className="mt-1 text-sm text-[#6b756f]">
                    Informasi dasar mengenai identitas anggota.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                      Nama Lengkap
                    </label>
                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                      Email
                    </label>
                    <input
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                      Nomor WhatsApp
                    </label>
                    <input
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                      Tanggal Lahir
                    </label>
                    <input
                      name="birthDate"
                      type="date"
                      value={formData.birthDate}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                      Pekerjaan
                    </label>
                    <input
                      name="occupation"
                      value={formData.occupation}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                      Alamat Lengkap
                    </label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      disabled={!isEditing}
                      rows={4}
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </div>

                {isEditing && (
                  <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-[#e5e8e2] pt-6">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="rounded-lg border border-[#e5e8e2] px-6 py-3 text-sm font-semibold text-[#6b756f] hover:bg-[#f7f7f2]"
                    >
                      Batal
                    </button>

                    <button
                      type="submit"
                      className="rounded-lg bg-[#153f32] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26]"
                    >
                      Simpan Perubahan
                    </button>
                  </div>
                )}
              </form>
            </div>

            {/* SECURITY CARD */}
            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-6 sm:p-8">
              <h3 className="font-bold text-[#153f32]">
                Keamanan Akun
              </h3>

              <p className="mt-2 text-sm leading-7 text-[#6b756f]">
                Kelola keamanan akun anggota, termasuk perubahan kata sandi
                dan informasi akses lainnya.
              </p>

              <button
                type="button"
                disabled
                className="mt-5 cursor-not-allowed rounded-lg border border-[#e5e8e2] px-5 py-3 text-sm font-semibold text-[#9ca39e]"
              >
                Ubah Kata Sandi — Segera Hadir
              </button>
            </div>

          </section>
        </div>
      </div>
    </main>
  );
}
