"use client";

import { useState } from "react";

const donationAmounts = [
  25000,
  50000,
  100000,
  250000,
  500000,
  1000000,
];

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export default function DonasiPage() {
  const [selectedAmount, setSelectedAmount] = useState(100000);
  const [customAmount, setCustomAmount] = useState("");

  const donationValue = customAmount
    ? Number(customAmount)
    : selectedAmount;

  return (
    <main className="flex-1">
      {/* HERO */}
      <section className="bg-[#153f32] py-24 text-white">
        <div className="container">
          <p className="mb-5 text-sm font-bold uppercase tracking-[3px] text-[#d8b76a]">
            Bersama Berbagi Kebaikan
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Setiap Donasi,
            <span className="block text-[#d8b76a]">
              Berarti bagi Sesama
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
            Dukungan dan kepedulian Anda menjadi bagian penting
            dalam menghadirkan manfaat melalui program sosial,
            kemanusiaan, pendidikan, dan pemberdayaan masyarakat.
          </p>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="bg-white py-16">
        <div className="container text-center">
          <p className="text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
            Salurkan Kepedulian
          </p>

          <h2 className="mt-4 text-3xl font-bold text-[#153f32] sm:text-4xl">
            Mari Berbagi dan Memberi Harapan
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-[#6b756f]">
            Tidak ada kebaikan yang terlalu kecil. Setiap
            kontribusi dapat menjadi langkah berarti untuk
            membantu sesama dan membangun masa depan yang lebih baik.
          </p>
        </div>
      </section>

      {/* DONATION FORM */}
      <section className="bg-[#f7f7f2] py-20">
        <div className="container">
          <div className="grid gap-10 lg:grid-cols-[1fr_0.8fr]">

            {/* FORM */}
            <div className="rounded-2xl border border-[#e5e8e2] bg-white p-7 shadow-sm sm:p-10">
              <p className="text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
                Formulir Donasi
              </p>

              <h2 className="mt-3 text-2xl font-bold text-[#153f32]">
                Tentukan Donasi Anda
              </h2>

              <p className="mt-3 text-sm leading-7 text-[#6b756f]">
                Silakan tentukan nominal donasi dan lengkapi
                informasi berikut.
              </p>

              {/* AMOUNT */}
              <div className="mt-8">
                <label className="mb-4 block text-sm font-bold text-[#26332e]">
                  Pilih Nominal Donasi
                </label>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {donationAmounts.map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => {
                        setSelectedAmount(amount);
                        setCustomAmount("");
                      }}
                      className={`rounded-lg border px-3 py-4 text-sm font-bold transition ${
                        selectedAmount === amount && !customAmount
                          ? "border-[#153f32] bg-[#153f32] text-white"
                          : "border-[#e5e8e2] text-[#153f32] hover:border-[#d8b76a]"
                      }`}
                    >
                      {formatRupiah(amount)}
                    </button>
                  ))}
                </div>
              </div>

              {/* CUSTOM AMOUNT */}
              <div className="mt-6">
                <label
                  htmlFor="customAmount"
                  className="mb-2 block text-sm font-bold text-[#26332e]"
                >
                  Atau Masukkan Nominal Lain
                </label>

                <input
                  id="customAmount"
                  type="number"
                  min="1000"
                  value={customAmount}
                  onChange={(event) => setCustomAmount(event.target.value)}
                  placeholder="Contoh: 75000"
                  className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3 text-sm outline-none transition focus:border-[#153f32]"
                />
              </div>

              {/* DONOR INFORMATION */}
              <div className="mt-8 border-t border-[#e5e8e2] pt-8">
                <h3 className="text-lg font-bold text-[#153f32]">
                  Informasi Donatur
                </h3>

                <div className="mt-5 space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      placeholder="Masukkan nama lengkap"
                      className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                      Email
                    </label>
                    <input
                      type="email"
                      placeholder="nama@email.com"
                      className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                      Nomor WhatsApp
                    </label>
                    <input
                      type="tel"
                      placeholder="08xxxxxxxxxx"
                      className="w-full rounded-lg border border-[#e5e8e2] px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#26332e]">
                      Pesan atau Doa (Opsional)
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Tuliskan pesan atau doa Anda..."
                      className="w-full resize-none rounded-lg border border-[#e5e8e2] px-4 py-3 text-sm outline-none focus:border-[#153f32]"
                    />
                  </div>
                </div>
              </div>

              {/* DONATION SUMMARY */}
              <div className="mt-8 rounded-xl bg-[#f7f7f2] p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[#6b756f]">
                    Total Donasi
                  </span>

                  <span className="text-xl font-bold text-[#153f32]">
                    {formatRupiah(donationValue || 0)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled
                className="mt-6 w-full cursor-not-allowed rounded-lg bg-[#153f32] px-6 py-4 text-sm font-bold text-white opacity-60"
              >
                Lanjutkan ke Pembayaran
              </button>

              <p className="mt-4 text-center text-xs leading-6 text-[#8b968e]">
                Fitur pengiriman formulir dan pembayaran akan
                diaktifkan setelah integrasi sistem donasi selesai.
              </p>
            </div>

            {/* INFORMATION */}
            <div className="space-y-6">
              <div className="rounded-2xl bg-[#153f32] p-8 text-white">
                <p className="text-sm font-bold uppercase tracking-[3px] text-[#d8b76a]">
                  Mengapa Berdonasi?
                </p>

                <h3 className="mt-4 text-2xl font-bold leading-snug">
                  Kebaikan Anda Membantu Menghadirkan Perubahan
                </h3>

                <div className="mt-8 space-y-6">
                  {[
                    {
                      title: "Kepedulian Sosial",
                      description:
                        "Mendukung masyarakat dan kelompok yang membutuhkan.",
                    },
                    {
                      title: "Aksi Kemanusiaan",
                      description:
                        "Membantu upaya kemanusiaan dan tanggap bencana.",
                    },
                    {
                      title: "Pendidikan",
                      description:
                        "Mendukung peningkatan pengetahuan dan keterampilan.",
                    },
                    {
                      title: "Pemberdayaan Ekonomi",
                      description:
                        "Mendorong kemandirian masyarakat dan UMKM.",
                    },
                  ].map((item, index) => (
                    <div key={item.title} className="flex gap-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#d8b76a] text-sm font-bold text-[#153f32]">
                        {index + 1}
                      </span>

                      <div>
                        <h4 className="font-bold">{item.title}</h4>
                        <p className="mt-1 text-sm leading-6 text-white/70">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-8">
                <h3 className="text-xl font-bold text-[#153f32]">
                  Informasi Pembayaran
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#6b756f]">
                  Informasi rekening resmi yayasan dan metode
                  pembayaran akan ditampilkan di bagian ini
                  setelah data pembayaran dikonfirmasi.
                </p>

                <div className="mt-6 rounded-xl border border-dashed border-[#cbd3cc] bg-[#f7f7f2] p-5 text-center">
                  <span className="text-2xl">🏦</span>
                  <p className="mt-3 text-sm font-bold text-[#153f32]">
                    Informasi Rekening Yayasan
                  </p>
                  <p className="mt-2 text-xs leading-6 text-[#8b968e]">
                    Menunggu informasi rekening resmi
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    </main>
  );
}