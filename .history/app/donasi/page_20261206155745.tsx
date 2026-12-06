
"use client";

import { useState } from "react";
import Image from "next/image";

const donationAmounts = [
  25000,
  50000,
  100000,
  250000,
  500000,
  1000000,
];

const ACCOUNT_NUMBER = "204101012737500";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

type PaymentMethod = "bri" | "qris";

type DonationApiResponse = {
  message?: string;
  error?: string;
  donation?: {
    id: string;
    amount: number;
    paymentMethod: PaymentMethod;
    paymentStatus: string;
    createdAt: string;
  };
};

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export default function DonasiPage() {
  const [selectedAmount, setSelectedAmount] = useState(100000);
  const [customAmount, setCustomAmount] = useState("");
  const [copied, setCopied] = useState(false);

  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [donorMessage, setDonorMessage] = useState("");

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("bri");

  const [proofFile, setProofFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successData, setSuccessData] =
    useState<DonationApiResponse["donation"] | null>(null);

  const donationValue = customAmount
    ? Number(customAmount)
    : selectedAmount;

  const inputClass =
    "w-full rounded-lg border border-[#e5e8e2] px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-gray-400 focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10";

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(ACCOUNT_NUMBER);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch (error) {
      console.error("Gagal menyalin nomor rekening:", error);
      alert(
        "Gagal menyalin nomor rekening. Silakan salin secara manual."
      );
    }
  };

  const handleProofChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0] ?? null;

    setErrorMessage("");
    setProofFile(null);

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      setErrorMessage(
        "Bukti pembayaran harus berupa JPG, PNG, WEBP, atau PDF."
      );
      event.target.value = "";
      return;
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      setErrorMessage(
        "Ukuran bukti pembayaran harus lebih dari 0 dan maksimal 5 MB."
      );
      event.target.value = "";
      return;
    }

    setProofFile(file);
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setErrorMessage("");
    setSuccessData(null);

    const name = donorName.trim();
    const email = donorEmail.trim().toLowerCase();
    const phone = donorPhone.trim();

    if (!name || !email || !phone) {
      setErrorMessage("Mohon lengkapi informasi donatur.");
      return;
    }

    if (
      !Number.isSafeInteger(donationValue) ||
      donationValue < 1000
    ) {
      setErrorMessage("Nominal donasi minimal Rp1.000.");
      return;
    }

    if (!proofFile) {
      setErrorMessage("Mohon unggah bukti pembayaran.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("donor_name", name);
      formData.append("donor_email", email);
      formData.append("donor_phone", phone);
      formData.append("amount", String(donationValue));
      formData.append("message", donorMessage.trim());
      formData.append("payment_method", paymentMethod);
      formData.append("proof", proofFile);

      const response = await fetch("/api/donasi", {
        method: "POST",
        body: formData,
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
        },
      });

      const result: DonationApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Gagal mengirim konfirmasi donasi."
        );
      }

      if (!result.donation) {
        throw new Error(
          "Data donasi berhasil diproses, tetapi respons server tidak lengkap."
        );
      }

      setSuccessData(result.donation);

      setDonorName("");
      setDonorEmail("");
      setDonorPhone("");
      setDonorMessage("");
      setCustomAmount("");
      setSelectedAmount(100000);
      setProofFile(null);

      const fileInput = document.getElementById(
        "proof"
      ) as HTMLInputElement | null;

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (error) {
      console.error("Pengiriman donasi gagal:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengirim konfirmasi donasi."
      );
    } finally {
      setLoading(false);
    }
  };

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

              {/* SUCCESS MESSAGE */}
              {successData && (
                <div
                  role="status"
                  className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5"
                >
                  <h3 className="font-bold text-green-800">
                    Konfirmasi Donasi Berhasil Dikirim!
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-green-700">
                    Terima kasih atas kepedulian Anda. Bukti
                    pembayaran telah diterima dan donasi sedang
                    menunggu verifikasi administrator.
                  </p>

                  <div className="mt-4 rounded-lg bg-white p-4">
                    <p className="text-xs text-gray-500">
                      ID Donasi
                    </p>
                    <p className="mt-1 break-all text-sm font-bold text-[#153f32]">
                      {successData.id}
                    </p>

                    <p className="mt-4 text-xs text-gray-500">
                      Nominal Donasi
                    </p>
                    <p className="mt-1 font-bold text-[#153f32]">
                      {formatRupiah(successData.amount)}
                    </p>

                    <p className="mt-4 text-xs text-gray-500">
                      Status
                    </p>
                    <p className="mt-1 text-sm font-bold text-amber-700">
                      Menunggu Verifikasi
                    </p>
                  </div>

                  <p className="mt-4 text-xs leading-6 text-green-700">
                    Simpan ID donasi tersebut sebagai referensi
                    apabila Anda ingin menghubungi pihak yayasan.
                  </p>
                </div>
              )}

              {/* ERROR MESSAGE */}
              {errorMessage && (
                <div
                  role="alert"
                  className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  {errorMessage}
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="mt-8 space-y-6"
              >
                {/* AMOUNT */}
                <div>
                  <label className="mb-4 block text-sm font-bold text-[#26332e]">
                    Pilih Nominal Donasi
                  </label>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {donationAmounts.map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        disabled={loading}
                        onClick={() => {
                          setSelectedAmount(amount);
                          setCustomAmount("");
                        }}
                        className={`rounded-lg border px-3 py-4 text-sm font-bold transition disabled:opacity-50 ${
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
                <div>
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
                    step="1000"
                    value={customAmount}
                    disabled={loading}
                    onChange={(event) =>
                      setCustomAmount(event.target.value)
                    }
                    placeholder="Contoh: 75000"
                    className={inputClass}
                  />
                </div>

                {/* DONOR INFORMATION */}
                <div className="border-t border-[#e5e8e2] pt-8">
                  <h3 className="text-lg font-bold text-[#153f32]">
                    Informasi Donatur
                  </h3>

                  <div className="mt-5 space-y-5">
                    <div>
                      <label
                        htmlFor="donorName"
                        className="mb-2 block text-sm font-semibold text-[#26332e]"
                      >
                        Nama Lengkap
                      </label>

                      <input
                        id="donorName"
                        type="text"
                        value={donorName}
                        onChange={(event) =>
                          setDonorName(event.target.value)
                        }
                        placeholder="Masukkan nama lengkap"
                        maxLength={100}
                        autoComplete="name"
                        required
                        disabled={loading}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="donorEmail"
                        className="mb-2 block text-sm font-semibold text-[#26332e]"
                      >
                        Email
                      </label>

                      <input
                        id="donorEmail"
                        type="email"
                        value={donorEmail}
                        onChange={(event) =>
                          setDonorEmail(event.target.value)
                        }
                        placeholder="nama@email.com"
                        maxLength={254}
                        autoComplete="email"
                        required
                        disabled={loading}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="donorPhone"
                        className="mb-2 block text-sm font-semibold text-[#26332e]"
                      >
                        Nomor WhatsApp
                      </label>

                      <input
                        id="donorPhone"
                        type="tel"
                        value={donorPhone}
                        onChange={(event) =>
                          setDonorPhone(event.target.value)
                        }
                        placeholder="08xxxxxxxxxx"
                        maxLength={20}
                        autoComplete="tel"
                        required
                        disabled={loading}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="donorMessage"
                        className="mb-2 block text-sm font-semibold text-[#26332e]"
                      >
                        Pesan atau Doa (Opsional)
                      </label>

                      <textarea
                        id="donorMessage"
                        rows={4}
                        value={donorMessage}
                        onChange={(event) =>
                          setDonorMessage(event.target.value)
                        }
                        placeholder="Tuliskan pesan atau doa Anda..."
                        maxLength={2000}
                        disabled={loading}
                        className={`${inputClass} resize-none`}
                      />
                    </div>
                  </div>
                </div>

                {/* PAYMENT METHOD */}
                <div className="border-t border-[#e5e8e2] pt-8">
                  <h3 className="text-lg font-bold text-[#153f32]">
                    Metode Pembayaran
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#6b756f]">
                    Pilih metode yang digunakan untuk melakukan donasi.
                  </p>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => setPaymentMethod("bri")}
                      className={`rounded-xl border p-4 text-left transition ${
                        paymentMethod === "bri"
                          ? "border-[#153f32] bg-[#153f32]/5 ring-1 ring-[#153f32]"
                          : "border-[#e5e8e2] hover:border-[#d8b76a]"
                      }`}
                    >
                      <span className="font-extrabold text-blue-800">
                        BRI
                      </span>
                      <p className="mt-2 text-sm font-bold text-[#153f32]">
                        Transfer Bank
                      </p>
                      <p className="mt-1 text-xs text-[#8b968e]">
                        Transfer ke rekening yayasan
                      </p>

                      {paymentMethod === "bri" && (
                        <p className="mt-3 text-xs font-bold text-[#153f32]">
                          ✓ Dipilih
                        </p>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => setPaymentMethod("qris")}
                      className={`rounded-xl border p-4 text-left transition ${
                        paymentMethod === "qris"
                          ? "border-[#153f32] bg-[#153f32]/5 ring-1 ring-[#153f32]"
                          : "border-[#e5e8e2] hover:border-[#d8b76a]"
                      }`}
                    >
                      <span className="text-lg font-extrabold text-[#153f32]">
                        QRIS
                      </span>
                      <p className="mt-2 text-sm font-bold text-[#153f32]">
                        Scan QR
                      </p>
                      <p className="mt-1 text-xs text-[#8b968e]">
                        Bayar melalui aplikasi pembayaran
                      </p>

                      {paymentMethod === "qris" && (
                        <p className="mt-3 text-xs font-bold text-[#153f32]">
                          ✓ Dipilih
                        </p>
                      )}
                    </button>
                  </div>
                </div>

                {/* PROOF OF PAYMENT */}
                <div className="border-t border-[#e5e8e2] pt-8">
                  <h3 className="text-lg font-bold text-[#153f32]">
                    Bukti Pembayaran
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#6b756f]">
                    Unggah bukti transfer atau pembayaran QRIS
                    setelah transaksi berhasil dilakukan.
                  </p>

                  <div className="mt-5">
                    <label
                      htmlFor="proof"
                      className="mb-2 block text-sm font-semibold text-[#26332e]"
                    >
                      Upload Bukti Pembayaran *
                    </label>

                    <input
                      id="proof"
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                      onChange={handleProofChange}
                      disabled={loading}
                      required
                      className={`${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-[#153f32] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white`}
                    />

                    {proofFile && (
                      <p className="mt-2 break-all text-xs text-green-700">
                        File dipilih: {proofFile.name}
                      </p>
                    )}

                    <p className="mt-2 text-xs leading-5 text-[#8b968e]">
                      Format JPG, PNG, WEBP, atau PDF.
                      Ukuran maksimal 5 MB.
                    </p>
                  </div>
                </div>

                {/* DONATION SUMMARY */}
                <div className="rounded-xl bg-[#f7f7f2] p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#6b756f]">
                      Total Donasi
                    </span>

                    <span className="text-xl font-bold text-[#153f32]">
                      {formatRupiah(donationValue || 0)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#e5e8e2] pt-3">
                    <span className="text-xs text-[#8b968e]">
                      Metode Pembayaran
                    </span>

                    <span className="text-sm font-bold text-[#153f32]">
                      {paymentMethod === "bri" ? "Transfer BRI" : "QRIS"}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-[#153f32] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading
                    ? "Mengirim Konfirmasi Donasi..."
                    : "Kirim Konfirmasi Donasi"}
                </button>

                <p className="text-center text-xs leading-6 text-[#8b968e]">
                  Dengan mengirim formulir ini, Anda menyatakan
                  bahwa informasi dan bukti pembayaran yang
                  diberikan adalah benar.
                </p>
              </form>
            </div>

            {/* INFORMATION */}
            <div className="space-y-6">

              {/* BENEFITS */}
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

              {/* PAYMENT INFORMATION */}
              <div className="rounded-2xl border border-[#e5e8e2] bg-white p-8">
                <p className="text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
                  Salurkan Donasi
                </p>

                <h3 className="mt-3 text-2xl font-bold text-[#153f32]">
                  Metode Pembayaran
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#6b756f]">
                  Donasi dapat disalurkan melalui transfer
                  Bank BRI atau pembayaran menggunakan QRIS.
                  Silakan pilih metode yang paling mudah.
                </p>

                {/* BANK TRANSFER */}
                <div className="mt-7 overflow-hidden rounded-xl border border-[#e5e8e2]">
                  <div className="flex items-center gap-3 bg-[#f7f7f2] px-5 py-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-xl font-extrabold text-blue-800 shadow-sm">
                      BRI
                    </div>

                    <div>
                      <h4 className="font-bold text-[#153f32]">
                        Transfer Bank BRI
                      </h4>
                      <p className="text-xs text-[#8b968e]">
                        Transfer melalui ATM, mobile banking, atau internet banking
                      </p>
                    </div>
                  </div>

                  <div className="p-5">
                    <p className="text-xs font-medium text-[#8b968e]">
                      Nomor Rekening
                    </p>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xl font-bold tracking-wider text-[#153f32] sm:text-2xl">
                        2041 0101 2737 500
                      </p>

                      <button
                        type="button"
                        onClick={handleCopyAccount}
                        className="inline-flex items-center justify-center rounded-lg bg-[#153f32] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#102f26]"
                      >
                        {copied ? "Tersalin ✓" : "Salin Rekening"}
                      </button>
                    </div>

                    <div className="mt-5 border-t border-[#e5e8e2] pt-4">
                      <p className="text-xs text-[#8b968e]">
                        Atas Nama
                      </p>
                      <p className="mt-1 font-bold text-[#26332e]">
                        Yayasan Cakrawala Garda
                      </p>
                    </div>

                    <div className="mt-4 rounded-lg bg-[#f7f7f2] p-4">
                      <p className="text-xs leading-6 text-[#6b756f]">
                        Pastikan nama penerima transfer sesuai
                        dengan nama yayasan sebelum menyelesaikan
                        transaksi.
                      </p>
                    </div>
                  </div>
                </div>

                {/* QRIS */}
                <div className="mt-6 overflow-hidden rounded-xl border border-[#e5e8e2]">
                  <div className="bg-[#f7f7f2] px-5 py-4">
                    <h4 className="font-bold text-[#153f32]">
                      Pembayaran QRIS
                    </h4>
                    <p className="mt-1 text-xs text-[#8b968e]">
                      Scan QR menggunakan aplikasi pembayaran yang mendukung QRIS
                    </p>
                  </div>

                  <div className="p-5">
                    <div className="mx-auto max-w-[320px] rounded-xl border border-[#e5e8e2] bg-white p-3">
                      <Image
                        src="/images/qris-ycgi.jpg"
                        alt="QRIS Yayasan Cakrawala Garda"
                        width={1154}
                        height={1600}
                        priority
                        className="h-auto w-full object-contain"
                      />
                    </div>

                    <div className="mt-5 text-center">
                      <p className="font-bold text-[#153f32]">
                        Yayasan Cakrawala Garda
                      </p>

                      <p className="mt-1 text-xs text-[#8b968e]">
                        QRIS resmi yayasan
                      </p>
                    </div>

                    <div className="mt-5 rounded-lg bg-[#f7f7f2] p-4">
                      <p className="text-xs font-semibold text-[#153f32]">
                        Cara melakukan pembayaran:
                      </p>

                      <ol className="mt-2 list-inside list-decimal space-y-2 text-xs leading-5 text-[#6b756f]">
                        <li>
                          Buka aplikasi mobile banking atau dompet digital
                          yang mendukung QRIS.
                        </li>
                        <li>
                          Pilih menu Scan QR atau QRIS.
                        </li>
                        <li>
                          Arahkan kamera ke kode QR di atas.
                        </li>
                        <li>
                          Periksa nama merchant sebelum melakukan pembayaran.
                        </li>
                        <li>
                          Masukkan nominal donasi dan selesaikan pembayaran.
                        </li>
                      </ol>
                    </div>
                  </div>
                </div>

                {/* REMINDER */}
                <div className="mt-6 rounded-xl border border-[#d8b76a]/40 bg-[#fbf9f1] p-4">
                  <p className="text-sm font-bold text-[#153f32]">
                    Terima kasih atas kepedulian Anda
                  </p>

                  <p className="mt-2 text-xs leading-6 text-[#6b756f]">
                    Setiap donasi yang Anda berikan merupakan
                    dukungan berarti bagi program sosial,
                    kemanusiaan, pendidikan, dan pemberdayaan
                    masyarakat yang dijalankan yayasan.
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
