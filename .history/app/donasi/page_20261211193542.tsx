"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";

type PaymentMethod = "bri" | "qris";

type SuccessData = {
  id: string;
  donation_code: string;
  amount: number;
  payment_method: PaymentMethod;
  payment_status: string;
};

type ApiResponse = {
  message?: string;
  donation?: SuccessData;
};

const DONATION_AMOUNTS = [25_000, 50_000, 100_000, 250_000, 500_000, 1_000_000];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const BRI_ACCOUNT_NUMBER = "204101012737500";
const BRI_ACCOUNT_DISPLAY = "2041 0101 2737 500";
const ACCOUNT_NAME = "Yayasan Cakrawala Garda";
const QRIS_IMAGE = "/images/qris.png";
const QRIS_LOGO = "/images/qris-font.png";

const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function QrisBrand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`relative ${compact ? "h-10 w-20" : "h-14 w-32"}`}>
      <Image
        src={QRIS_LOGO}
        alt="Logo QRIS"
        fill
        sizes={compact ? "80px" : "128px"}
        className="object-contain"
      />
    </div>
  );
}

export default function DonasiPage() {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(100_000);
  const [customAmount, setCustomAmount] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [donorMessage, setDonorMessage] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bri");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successData, setSuccessData] = useState<SuccessData | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const amount = customAmount.trim()
    ? Number(customAmount)
    : selectedAmount ?? 0;

  function handleAmountSelect(value: number) {
    setSelectedAmount(value);
    setCustomAmount("");
    setErrorMessage("");
  }

  async function handleCopyAccount() {
    setCopyMessage("");

    try {
      await navigator.clipboard.writeText(BRI_ACCOUNT_NUMBER);
      setCopied(true);
      setCopyMessage("Nomor rekening berhasil disalin.");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopyMessage(
        "Nomor rekening tidak dapat disalin otomatis. Silakan salin secara manual."
      );
    }
  }

  function handleFileChange(file: File | null) {
    setErrorMessage("");

    if (!file) {
      setProofFile(null);
      return;
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setProofFile(null);
      setErrorMessage("Format file harus JPG, PNG, WEBP, atau PDF.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setProofFile(null);
      setErrorMessage("Ukuran file maksimal 5 MB.");
      return;
    }

    setProofFile(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setErrorMessage("");

    if (!donorName.trim() || !donorEmail.trim() || !donorPhone.trim()) {
      setErrorMessage("Lengkapi nama, email, dan nomor WhatsApp.");
      return;
    }

    if (
      !Number.isSafeInteger(amount) ||
      amount < 1_000 ||
      amount > 1_000_000_000
    ) {
      setErrorMessage("Nominal donasi minimal Rp1.000 dan maksimal Rp1 miliar.");
      return;
    }

    if (!proofFile) {
      setErrorMessage("Silakan unggah bukti pembayaran terlebih dahulu.");
      return;
    }

    const formData = new FormData();
    formData.append("donor_name", donorName.trim());
    formData.append("donor_email", donorEmail.trim());
    formData.append("donor_phone", donorPhone.trim());
    formData.append("amount", String(amount));
    formData.append("message", donorMessage.trim());
    formData.append("payment_method", paymentMethod);
    formData.append("proof", proofFile);

    setLoading(true);

    try {
      const response = await fetch("/api/donasi", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      });

      const result = (await response.json()) as ApiResponse;

      if (!response.ok || !result.donation) {
        throw new Error(result.message || "Gagal mengirim donasi.");
      }

      setSuccessData(result.donation);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengirim donasi."
      );
    } finally {
      setLoading(false);
    }
  }

  if (successData) {
    return (
      <main className="min-h-screen bg-[#f7f8f5] px-4 py-12">
        <div className="mx-auto max-w-xl">
          <div className="rounded-3xl border border-[#e5e9e3] bg-white p-7 text-center shadow-sm sm:p-10">
            <div
              aria-hidden="true"
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#e8f2e9] text-4xl text-[#285b40]"
            >
              ✓
            </div>

            <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-[#9b8146]">
              Donasi berhasil dikirim
            </p>

            <h1 className="mt-3 text-3xl font-bold text-[#173b2d]">
              Terima kasih atas kebaikan Anda
            </h1>

            <p className="mt-3 leading-7 text-gray-600">
              Bukti pembayaran telah kami terima. Donasi Anda sedang menunggu
              pemeriksaan administrator.
            </p>

            <dl className="mt-8 rounded-2xl bg-[#f5f7f3] p-5 text-left">
              <div className="flex justify-between gap-4 border-b border-gray-200 pb-3">
                <dt className="text-sm text-gray-500">Kode donasi</dt>
                <dd className="break-all text-right text-sm font-bold text-[#173b2d]">
                  {successData.donation_code}
                </dd>
              </div>

              <div className="flex justify-between gap-4 border-b border-gray-200 py-3">
                <dt className="text-sm text-gray-500">Nominal</dt>
                <dd className="text-right font-bold text-[#173b2d]">
                  {formatRupiah(successData.amount)}
                </dd>
              </div>

              <div className="flex justify-between gap-4 border-b border-gray-200 py-3">
                <dt className="text-sm text-gray-500">Pembayaran</dt>
                <dd className="text-sm font-semibold text-[#173b2d]">
                  {successData.payment_method === "bri"
                    ? "Transfer BRI"
                    : "QRIS"}
                </dd>
              </div>

              <div className="flex justify-between gap-4 pt-3">
                <dt className="text-sm text-gray-500">Status</dt>
                <dd className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                  Menunggu Verifikasi
                </dd>
              </div>
            </dl>

            <p className="mt-5 text-sm leading-6 text-gray-500">
              Simpan kode donasi ini sebagai referensi jika Anda perlu
              menghubungi Yayasan Cakrawala Garda.
            </p>

            <Link
              href="/"
              className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-[#173b2d] px-6 py-3.5 font-semibold text-white transition hover:bg-[#24513d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173b2d] focus-visible:ring-offset-2"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5]">
      <section className="relative overflow-hidden bg-[#102f26] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-44 -left-20 h-96 w-96 rounded-full border border-white/10"
        />

        <div className="relative mx-auto max-w-6xl px-5 pb-14 pt-14 sm:px-8 sm:pb-20 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d8b76a]/40 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#e5c77e]">
              <div className="mx-auto flex h-28 w-28 items-center justify-center sm:h-36 sm:w-36">
                <Image
                src="/images/love-merahputih.png"
                alt="Ilustrasi cinta Indonesia"
                width={144}
                height={144}
                priority
                className="h-full w-full object-contain"
                />
                </div>

            <h1 className="mt-6 text-4xl font-bold leading-tight sm:text-6xl">
              Kebaikan Kecil,
              <span className="block text-[#d8b76a]">Dampak Besar.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
              Setiap donasi membantu mendukung program Cakrawala Garda dan
              kegiatan bersama masyarakat.
            </p>

            <div
              aria-hidden="true"
              className="mx-auto mt-8 h-1 w-20 rounded-full bg-[#d8b76a]"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <form onSubmit={handleSubmit} className="space-y-7">
          <section className="rounded-3xl border border-[#e7ebe5] bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a18445]">
                Langkah 01
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#173b2d]">
                Tentukan Nominal Donasi
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Pilih nominal yang ingin Anda donasikan.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {DONATION_AMOUNTS.map((value) => {
                const active =
                  selectedAmount === value && customAmount === "";

                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleAmountSelect(value)}
                    className={`rounded-xl border px-3 py-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173b2d] focus-visible:ring-offset-2 sm:text-base ${
                      active
                        ? "border-[#173b2d] bg-[#173b2d] text-white shadow-sm"
                        : "border-gray-200 bg-white text-[#244b39] hover:border-[#9b8146] hover:bg-[#faf9f4]"
                    }`}
                  >
                    {formatRupiah(value)}
                  </button>
                );
              })}
            </div>

            <div className="mt-5">
              <label
                htmlFor="customAmount"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Atau masukkan nominal lainnya
              </label>
              <div className="flex items-center rounded-xl border border-gray-200 px-4 focus-within:border-[#54765d] focus-within:ring-2 focus-within:ring-[#54765d]/10">
                <span className="border-r border-gray-200 py-3 pr-3 font-semibold text-gray-500">
                  Rp
                </span>
                <input
                  id="customAmount"
                  type="number"
                  inputMode="numeric"
                  min="1000"
                  max="1000000000"
                  step="1"
                  value={customAmount}
                  onChange={(event) => {
                    setCustomAmount(event.target.value);
                    setSelectedAmount(null);
                    setErrorMessage("");
                  }}
                  placeholder="Masukkan nominal donasi"
                  className="w-full border-0 bg-transparent px-3 py-3 text-sm text-gray-800 outline-none focus:ring-0"
                />
              </div>
              <p className="mt-2 text-xs text-gray-400">
                Minimal donasi Rp1.000.
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-[#e7ebe5] bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a18445]">
                Langkah 02
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#173b2d]">
                Informasi Donatur
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Lengkapi informasi untuk keperluan konfirmasi donasi.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="donorName"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Nama lengkap
                </label>
                <input
                  id="donorName"
                  required
                  maxLength={150}
                  autoComplete="name"
                  value={donorName}
                  onChange={(event) => setDonorName(event.target.value)}
                  placeholder="Masukkan nama lengkap"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#54765d] focus:ring-2 focus:ring-[#54765d]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="donorEmail"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Alamat email
                </label>
                <input
                  id="donorEmail"
                  required
                  type="email"
                  maxLength={254}
                  autoComplete="email"
                  value={donorEmail}
                  onChange={(event) => setDonorEmail(event.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#54765d] focus:ring-2 focus:ring-[#54765d]/10"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="donorPhone"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Nomor WhatsApp
                </label>
                <input
                  id="donorPhone"
                  required
                  type="tel"
                  maxLength={25}
                  autoComplete="tel"
                  value={donorPhone}
                  onChange={(event) => setDonorPhone(event.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#54765d] focus:ring-2 focus:ring-[#54765d]/10"
                />
                <p className="mt-2 text-xs text-gray-400">
                  Nomor ini digunakan untuk keperluan konfirmasi donasi.
                </p>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="donorMessage"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Pesan atau doa{" "}
                  <span className="font-normal text-gray-400">(opsional)</span>
                </label>
                <textarea
                  id="donorMessage"
                  rows={3}
                  maxLength={1000}
                  value={donorMessage}
                  onChange={(event) => setDonorMessage(event.target.value)}
                  placeholder="Tuliskan pesan atau doa Anda..."
                  className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#54765d] focus:ring-2 focus:ring-[#54765d]/10"
                />
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-[#e7ebe5] bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a18445]">
                Langkah 03
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#173b2d]">
                Metode Pembayaran
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Pilih metode pembayaran yang akan Anda gunakan.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={paymentMethod === "bri"}
                onClick={() => {
                  setPaymentMethod("bri");
                  setErrorMessage("");
                }}
                className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173b2d] focus-visible:ring-offset-2 ${
                  paymentMethod === "bri"
                    ? "border-[#173b2d] bg-[#f3f7f2] ring-1 ring-[#173b2d]"
                    : "border-gray-200 hover:border-gray-400"
                }`}
              >
                <span className="flex h-14 w-20 items-center justify-center rounded-lg bg-white p-2">
                  <Image
                    src="/images/bri.jpg"
                    alt="Logo Bank BRI"
                    width={76}
                    height={42}
                    className="h-auto max-h-10 w-auto object-contain"
                  />
                </span>
                <span className="flex-1">
                  <span className="block font-bold text-[#173b2d]">
                    Transfer BRI
                  </span>
                  <span className="mt-1 block text-xs text-gray-500">
                    Transfer melalui rekening BRI
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                    paymentMethod === "bri"
                      ? "border-[#173b2d] bg-[#173b2d] text-white"
                      : "border-gray-300"
                  }`}
                >
                  {paymentMethod === "bri" && (
                    <span className="text-xs">✓</span>
                  )}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={paymentMethod === "qris"}
                onClick={() => {
                  setPaymentMethod("qris");
                  setErrorMessage("");
                }}
                className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173b2d] focus-visible:ring-offset-2 ${
                  paymentMethod === "qris"
                    ? "border-[#173b2d] bg-[#f3f7f2] ring-1 ring-[#173b2d]"
                    : "border-gray-200 hover:border-gray-400"
                }`}
              >
                <span className="flex h-14 w-20 items-center justify-center rounded-lg bg-white p-2">
                  <QrisBrand compact />
                </span>
                <span className="flex-1">
                  <span className="block font-bold text-[#173b2d]">QRIS</span>
                  <span className="mt-1 block text-xs text-gray-500">
                    Bayar dengan memindai kode QR
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                    paymentMethod === "qris"
                      ? "border-[#173b2d] bg-[#173b2d] text-white"
                      : "border-gray-300"
                  }`}
                >
                  {paymentMethod === "qris" && (
                    <span className="text-xs">✓</span>
                  )}
                </span>
              </button>
            </div>

            {paymentMethod === "bri" && (
              <div className="mt-5 rounded-2xl border border-[#e4e9e2] bg-[#f8faf7] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-20 items-center justify-center rounded-lg bg-white p-2">
                      <Image
                        src="/images/bri.jpg"
                        alt="Logo Bank BRI"
                        width={76}
                        height={42}
                        className="h-auto max-h-9 w-auto object-contain"
                      />
                    </span>
                    <div>
                      <p className="font-bold text-[#173b2d]">
                        Bank Rakyat Indonesia
                      </p>
                      <p className="text-xs text-gray-500">
                        Rekening donasi
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#e5f0e6] px-3 py-1 text-xs font-semibold text-[#2d6842]">
                    Transfer Bank
                  </span>
                </div>

                <div className="mt-5 rounded-xl border border-gray-200 bg-white p-4">
                  <p className="text-xs text-gray-500">Nomor rekening</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xl font-bold tracking-wider text-[#173b2d] sm:text-2xl">
                      {BRI_ACCOUNT_DISPLAY}
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyAccount}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#173b2d] px-3 py-2 text-xs font-semibold text-[#173b2d] transition hover:bg-[#173b2d] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173b2d] focus-visible:ring-offset-2"
                    >
                      {copied ? "✓ Tersalin" : "Salin nomor"}
                    </button>
                  </div>
                  {copyMessage && (
                    <p aria-live="polite" className="mt-2 text-xs text-gray-500">
                      {copyMessage}
                    </p>
                  )}
                </div>

                <div className="mt-3">
                  <p className="text-xs text-gray-500">
                    Nama pemilik rekening
                  </p>
                  <p className="mt-1 font-bold text-[#173b2d]">
                    {ACCOUNT_NAME}
                  </p>
                </div>

                <p className="mt-4 text-xs leading-6 text-gray-500">
                  Transfer sesuai nominal donasi yang Anda pilih. Pastikan nama
                  rekening tujuan sesuai sebelum melakukan pembayaran.
                </p>
              </div>
            )}

            {paymentMethod === "qris" && (
              <div className="mt-5 rounded-2xl border border-[#e4e9e2] bg-[#f8faf7] p-5 sm:p-6">
                <div className="flex flex-col items-center text-center">
                  <QrisBrand />
                  <h3 className="mt-4 font-bold text-[#173b2d]">
                    Pembayaran melalui QRIS
                  </h3>
                  <p className="mt-1 max-w-md text-sm leading-6 text-gray-500">
                    Pindai kode QR menggunakan aplikasi mobile banking atau
                    dompet digital yang mendukung QRIS.
                  </p>
                </div>

                <div className="mx-auto mt-5 max-w-sm rounded-2xl border border-gray-200 bg-white p-4">
                  <div className="mb-3 flex items-center justify-between border-b border-gray-100 pb-3">
                    <QrisBrand compact />
                    <span className="rounded-full bg-[#eef3fa] px-3 py-1 text-[10px] font-bold text-[#173b70]">
                      QRIS
                    </span>
                  </div>

                  <Image
                    src={QRIS_IMAGE}
                    alt="Kode QRIS donasi Yayasan Cakrawala Garda"
                    width={1154}
                    height={1600}
                    priority
                    unoptimized
                    className="h-auto w-full rounded-lg object-contain"
                  />

                  <div className="mt-4 border-t border-dashed border-gray-200 pt-4 text-center">
                    <p className="text-xs text-gray-500">
                      Nama akun atau merchant QRIS
                    </p>
                    <p className="mt-1 font-bold text-[#173b2d]">
                      {ACCOUNT_NAME}
                    </p>
                  </div>
                </div>

                <a
                  href={QRIS_IMAGE}
                  download="QRIS-Donasi-Cakrawala-Garda.png"
                  className="mx-auto mt-5 inline-flex w-full max-w-sm items-center justify-center gap-2 rounded-xl border border-[#173b2d] bg-white px-5 py-3 text-sm font-semibold text-[#173b2d] transition hover:bg-[#edf3ed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173b2d] focus-visible:ring-offset-2"
                >
                  <svg
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <path d="m7 10 5 5 5-5" />
                    <path d="M12 15V3" />
                  </svg>
                  Unduh Gambar QRIS
                </a>

                <p className="mt-4 text-center text-xs leading-6 text-gray-500">
                  Pastikan nama merchant yang muncul di aplikasi pembayaran
                  sesuai sebelum menyelesaikan transaksi.
                </p>
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-[#e7ebe5] bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a18445]">
                Langkah 04
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#173b2d]">
                Bukti Pembayaran
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Unggah bukti transfer atau pembayaran QRIS Anda.
              </p>
            </div>

            <input
              ref={fileInputRef}
              id="proof"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
              className="sr-only"
              onChange={(event) =>
                handleFileChange(event.target.files?.[0] ?? null)
              }
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#cbd7cb] bg-[#f8faf7] px-5 py-9 text-center transition hover:border-[#54765d] hover:bg-[#f1f6f0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173b2d] focus-visible:ring-offset-2"
            >
              <span
                aria-hidden="true"
                className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e6efe5] text-2xl text-[#285b40]"
              >
                ↑
              </span>
              <span className="mt-4 font-semibold text-[#173b2d]">
                {proofFile
                  ? "Ganti file bukti pembayaran"
                  : "Pilih file bukti pembayaran"}
              </span>
              <span className="mt-2 text-xs text-gray-500">
                JPG, PNG, WEBP, atau PDF · Maksimal 5 MB
              </span>
              {proofFile && (
                <span className="mt-4 max-w-full break-all rounded-lg bg-white px-3 py-2 text-xs font-medium text-[#285b40]">
                  {proofFile.name}
                </span>
              )}
            </button>
          </section>

          <section className="rounded-3xl border border-[#e7ebe5] bg-white p-5 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-[#173b2d]">
              Ringkasan Donasi
            </h2>

            <dl className="mt-5 space-y-3 border-b border-gray-100 pb-5">
              <div className="flex justify-between gap-4 text-sm">
                <dt className="text-gray-500">Nominal donasi</dt>
                <dd className="font-semibold text-[#173b2d]">
                  {formatRupiah(amount || 0)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 text-sm">
                <dt className="text-gray-500">Metode pembayaran</dt>
                <dd className="font-semibold text-[#173b2d]">
                  {paymentMethod === "bri" ? "Transfer BRI" : "QRIS"}
                </dd>
              </div>
            </dl>

            {errorMessage && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#173b2d] px-6 py-4 font-bold text-white shadow-sm transition hover:bg-[#24513d] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#173b2d] focus-visible:ring-offset-2"
            >
              {loading ? (
                <>
                  <span
                    aria-hidden="true"
                    className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  />
                  Mengirim Donasi...
                </>
              ) : (
                "Kirim Donasi"
              )}
            </button>

            <p className="mt-4 text-center text-xs leading-6 text-gray-400">
              Dengan mengirim formulir ini, Anda menyatakan bahwa informasi
              yang diberikan benar. Donasi akan diproses setelah bukti
              pembayaran diverifikasi oleh administrator.
            </p>
          </section>
        </form>
      </section>
    </main>
  );
}