
"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Store,
  UserRound,
  MapPin,
  Phone,
  Mail,
  Package,
  Clock,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
} from "lucide-react";

type Props = {
  agendaId: string;
};

const inputClass =
  "w-full rounded-xl border border-[#e1e7e2] bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10";

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

export default function UmkmRegistrationForm({ agendaId }: Props) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [businessProducts, setBusinessProducts] = useState("");
  const [businessDuration, setBusinessDuration] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessNib, setBusinessNib] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      const supabase = createClient();

      const { error: registrationError } = await supabase.rpc(
        "register_agenda_umkm",
        {
          p_agenda_id: agendaId,
          p_full_name: fullName.trim(),
          p_email: email.trim().toLowerCase(),
          p_phone: phone.trim(),
          p_business_name: businessName.trim(),
          p_business_address: businessAddress.trim(),
          p_business_type: businessType.trim(),
          p_business_products: businessProducts.trim(),
          p_business_duration: businessDuration,
          p_business_description: businessDescription.trim() || null,
          p_business_nib: businessNib.trim() || null,
        }
      );

      if (registrationError) {
        throw registrationError;
      }

      setSuccess(true);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengirim pendaftaran.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-6 sm:p-8">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 className="h-8 w-8 text-green-700" />
        </div>

        <h3 className="mt-4 text-xl font-bold text-gray-900">
          Pendaftaran UMKM Berhasil!
        </h3>

        <p className="mt-2 text-sm leading-7 text-gray-600">
          Terima kasih telah mendaftarkan usaha kamu dalam program
          Pemberdayaan dan Pendampingan UMKM Yayasan Cakrawala Garda
          Indonesia.
        </p>

        <div className="mt-5 rounded-xl bg-white p-4">
          <p className="text-sm font-semibold text-gray-800">
            Status pendaftaran: Menunggu
          </p>
          <p className="mt-1 text-xs leading-6 text-gray-500">
            Data usaha kamu telah diterima dan akan diperiksa oleh
            administrator yayasan.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e7eae3] bg-white shadow-sm">
      {/* HEADER FORM */}
      <div className="bg-[#153f32] p-6 text-white sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
          <Store size={25} className="text-[#d8b76a]" />
        </div>

        <h3 className="mt-4 text-xl font-bold sm:text-2xl">
          Pendaftaran Pelaku UMKM
        </h3>

        <p className="mt-2 text-sm leading-7 text-white/75">
          Bergabunglah dalam program pemberdayaan dan pendampingan UMKM
          untuk mengembangkan usaha bersama Yayasan Cakrawala Garda
          Indonesia.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 p-6 sm:p-8">
        {/* IDENTITAS PEMILIK */}
        <section>
          <div className="mb-5 flex items-center gap-3 border-b border-[#edf0e9] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3ef] text-[#153f32]">
              <UserRound size={20} />
            </div>
            <div>
              <h4 className="font-bold text-[#153f32]">
                Identitas Pemilik Usaha
              </h4>
              <p className="text-xs text-gray-500">
                Informasi mengenai pemilik atau penanggung jawab usaha.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>
                Nama Lengkap Pemilik <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={150}
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Masukkan nama lengkap"
                className={inputClass}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Nomor WhatsApp <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="tel"
                    required
                    maxLength={25}
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INFORMASI USAHA */}
        <section>
          <div className="mb-5 flex items-center gap-3 border-b border-[#edf0e9] pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3ef] text-[#153f32]">
              <Store size={20} />
            </div>
            <div>
              <h4 className="font-bold text-[#153f32]">
                Informasi Usaha
              </h4>
              <p className="text-xs text-gray-500">
                Lengkapi informasi usaha yang ingin didaftarkan.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>
                Nama Usaha <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={200}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Contoh: Warung Berkah, Kerajinan Nusantara"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Alamat Usaha <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin
                  size={17}
                  className="absolute left-4 top-4 text-gray-400"
                />
                <textarea
                  required
                  rows={3}
                  maxLength={1000}
                  value={businessAddress}
                  onChange={(e) => setBusinessAddress(e.target.value)}
                  placeholder="Masukkan alamat lengkap tempat usaha"
                  className={`${inputClass} resize-y pl-11`}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Jenis Usaha <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className={inputClass}
              >
                <option value="">Pilih jenis usaha</option>
                <option value="Kuliner dan Makanan">
                  Kuliner dan Makanan
                </option>
                <option value="Fashion dan Pakaian">
                  Fashion dan Pakaian
                </option>
                <option value="Kerajinan dan Kreatif">
                  Kerajinan dan Kreatif
                </option>
                <option value="Perdagangan dan Retail">
                  Perdagangan dan Retail
                </option>
                <option value="Jasa dan Layanan">Jasa dan Layanan</option>
                <option value="Pertanian dan Peternakan">
                  Pertanian dan Peternakan
                </option>
                <option value="Kecantikan dan Kesehatan">
                  Kecantikan dan Kesehatan
                </option>
                <option value="Teknologi dan Digital">
                  Teknologi dan Digital
                </option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>
                Produk atau Jasa yang Ditawarkan{" "}
                <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Package
                  size={17}
                  className="absolute left-4 top-4 text-gray-400"
                />
                <textarea
                  required
                  rows={3}
                  maxLength={1500}
                  value={businessProducts}
                  onChange={(e) => setBusinessProducts(e.target.value)}
                  placeholder="Jelaskan produk atau jasa yang dijual"
                  className={`${inputClass} resize-y pl-11`}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Lama Usaha Berjalan <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Clock
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <select
                  required
                  value={businessDuration}
                  onChange={(e) => setBusinessDuration(e.target.value)}
                  className={`${inputClass} pl-11`}
                >
                  <option value="">Pilih lama usaha</option>
                  <option value="Belum berjalan">Belum berjalan</option>
                  <option value="Kurang dari 1 tahun">
                    Kurang dari 1 tahun
                  </option>
                  <option value="1–2 tahun">1–2 tahun</option>
                  <option value="3–5 tahun">3–5 tahun</option>
                  <option value="6–10 tahun">6–10 tahun</option>
                  <option value="Lebih dari 10 tahun">
                    Lebih dari 10 tahun
                  </option>
                </select>
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Deskripsi Usaha
                <span className="ml-2 text-xs font-normal text-gray-400">
                  (Opsional)
                </span>
              </label>
              <div className="relative">
                <FileText
                  size={17}
                  className="absolute left-4 top-4 text-gray-400"
                />
                <textarea
                  rows={4}
                  maxLength={3000}
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  placeholder="Ceritakan tentang usaha, target pasar, atau kendala yang sedang dihadapi"
                  className={`${inputClass} resize-y pl-11`}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Nomor Induk Berusaha (NIB)
                <span className="ml-2 text-xs font-normal text-gray-400">
                  (Opsional)
                </span>
              </label>
              <input
                type="text"
                maxLength={50}
                value={businessNib}
                onChange={(e) => setBusinessNib(e.target.value)}
                placeholder="Masukkan nomor NIB jika tersedia"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* INFORMASI */}
        <div className="rounded-xl border border-[#e7eae3] bg-[#f7f7f2] p-4">
          <p className="text-sm leading-6 text-[#66736a]">
            <span className="font-semibold text-[#153f32]">
              Informasi:
            </span>{" "}
            Pendaftaran ini terbuka untuk seluruh pelaku UMKM. Kamu tidak
            perlu memiliki akun anggota yayasan. Data yang dikirim akan
            diperiksa oleh administrator.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <p className="text-sm leading-6 text-red-700">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 size={19} className="animate-spin" />
              Mengirim Pendaftaran...
            </>
          ) : (
            <>
              Kirim Pendaftaran UMKM
              <ArrowRight size={18} />
            </>
          )}
        </button>

        <p className="text-center text-xs leading-5 text-gray-400">
          Pastikan seluruh informasi yang kamu masukkan sudah benar.
        </p>
      </form>
    </div>
  );
}
