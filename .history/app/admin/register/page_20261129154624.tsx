
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminRegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setSuccess(false);

    if (password.length < 12) {
      setMessage("Password admin baru minimal 12 karakter.");
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setMessage("Password harus memiliki minimal 1 huruf besar.");
      return;
    }

    if (!/[a-z]/.test(password)) {
      setMessage("Password harus memiliki minimal 1 huruf kecil.");
      return;
    }

    if (!/[0-9]/.test(password)) {
      setMessage("Password harus memiliki minimal 1 angka.");
      return;
    }

    if (!/[^A-Za-z0-9\s]/.test(password)) {
      setMessage("Password harus memiliki minimal 1 simbol.");
      return;
    }

    if (confirmation !== "BUAT ADMIN") {
      setMessage('Ketik "BUAT ADMIN" untuk melanjutkan.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/admin/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          address,
          password,
          currentPassword,
          confirmation,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Gagal membuat akun admin.");
        return;
      }

      setSuccess(true);
      setMessage("Akun administrator berhasil dibuat.");

      setName("");
      setEmail("");
      setPhone("");
      setAddress("");
      setPassword("");
      setCurrentPassword("");
      setConfirmation("");
    } catch {
      setMessage("Tidak dapat menghubungi server. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f7f2] px-5 py-12">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/admin/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#52645b] transition hover:text-[#153f32]"
        >
          <span>←</span>
          Kembali ke Dashboard
        </Link>

        <div className="overflow-hidden rounded-2xl border border-[#e6e9e3] bg-white shadow-sm">
          <div className="bg-[#153f32] px-7 py-8 text-white sm:px-10">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-2xl">
              ♙
            </div>

            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#d8b76a]">
              Administrator Management
            </p>

            <h1 className="text-2xl font-semibold sm:text-3xl">
              Tambah Administrator
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
              Buat akun administrator baru untuk membantu mengelola
              website Yayasan Cakrawala Garda Indonesia.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7 p-7 sm:p-10">
            <div>
              <h2 className="text-base font-semibold text-[#26332e]">
                Informasi Administrator Baru
              </h2>
              <p className="mt-1 text-sm text-[#7a847e]">
                Masukkan identitas dan informasi akun administrator.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#26332e]">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masukkan nama lengkap"
                  className="w-full rounded-xl border border-[#dfe4df] px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#26332e]">
                  Email Administrator
                </label>
                <input
                  type="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@contoh.com"
                  className="w-full rounded-xl border border-[#dfe4df] px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#26332e]">
                  Nomor Handphone
                </label>
                <input
                  type="tel"
                  required
                  maxLength={20}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full rounded-xl border border-[#dfe4df] px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#26332e]">
                  Alamat Lengkap
                </label>
                <textarea
                  required
                  maxLength={500}
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Masukkan alamat lengkap, termasuk kelurahan, kecamatan, kota, dan kode pos"
                  className="w-full resize-y rounded-xl border border-[#dfe4df] px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#26332e]">
                  Password Admin Baru
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={12}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 12 karakter"
                    className="w-full rounded-xl border border-[#dfe4df] px-4 py-3 pr-20 text-sm text-[#26332e] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-[#63736a] hover:text-[#153f32]"
                  >
                    {showPassword ? "Sembunyikan" : "Lihat"}
                  </button>
                </div>
                <p className="mt-2 text-xs text-[#89928c]">
                  Gunakan kombinasi huruf besar, huruf kecil, angka, dan simbol.
                </p>
              </div>
            </div>

            <div className="border-t border-[#edf0eb] pt-7">
              <h2 className="text-base font-semibold text-[#26332e]">
                Verifikasi Keamanan
              </h2>
              <p className="mt-1 text-sm text-[#7a847e]">
                Verifikasi diperlukan untuk memastikan pembuatan akun
                dilakukan oleh administrator yang berwenang.
              </p>

              <div className="mt-5 space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#26332e]">
                    Password Admin Saat Ini
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Masukkan password akun yang sedang login"
                      className="w-full rounded-xl border border-[#dfe4df] px-4 py-3 pr-20 text-sm text-[#26332e] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowCurrentPassword(!showCurrentPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-[#63736a] hover:text-[#153f32]"
                    >
                      {showCurrentPassword ? "Sembunyikan" : "Lihat"}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#26332e]">
                    Konfirmasi Pembuatan Admin
                  </label>
                  <input
                    type="text"
                    required
                    value={confirmation}
                    onChange={(e) => setConfirmation(e.target.value)}
                    placeholder="Ketik BUAT ADMIN"
                    className="w-full rounded-xl border border-[#dfe4df] px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
                  />
                  <p className="mt-2 text-xs text-[#89928c]">
                    Ketik persis: <strong>BUAT ADMIN</strong>
                  </p>
                </div>
              </div>
            </div>

            {message && (
              <div
                className={`rounded-xl border px-4 py-3 text-sm ${
                  success
                    ? "border-green-200 bg-green-50 text-green-700"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
                role="status"
              >
                {message}
              </div>
            )}

            <div className="rounded-xl border border-[#eadfbd] bg-[#fbf8ef] p-4">
              <p className="text-sm font-semibold text-[#705d2d]">
                Perhatian
              </p>
              <p className="mt-1 text-xs leading-5 text-[#81734f]">
                Akun yang dibuat akan langsung memperoleh hak akses
                administrator. Pastikan email yang dimasukkan benar-benar
                milik orang yang dipercaya.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-[#153f32] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Memproses..." : "Buat Akun Administrator"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-[#929b94]">
          © Yayasan Cakrawala Garda Indonesia
        </p>
      </div>
    </main>
  );
}
