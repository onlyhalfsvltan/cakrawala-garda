
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  User,
} from "lucide-react";

type ProfileData = {
  full_name: string;
  phone: string;
  address: string;
  occupation: string;
  birth_date: string;
};

const initialProfile: ProfileData = {
  full_name: "",
  phone: "",
  address: "",
  occupation: "",
  birth_date: "",
};

export default function EditAdminProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileData>(initialProfile);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/admin/profile", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Gagal mengambil data profil.");
        }

        const data = result.profile;

        setProfile({
          full_name: data?.full_name || "",
          phone: data?.phone || "",
          address: data?.address || "",
          occupation: data?.occupation || "",
          birth_date: data?.birth_date || "",
        });

        setEmail(result.email || "");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat mengambil profil."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function handleChange(
    field: keyof ProfileData,
    value: string
  ) {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
    setSuccess("");
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!profile.full_name.trim()) {
      setError("Nama lengkap wajib diisi.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: profile.full_name.trim(),
          phone: profile.phone.trim(),
          address: profile.address.trim(),
          occupation: profile.occupation.trim(),
          birth_date: profile.birth_date || null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Gagal menyimpan profil.");
      }

      setSuccess("Profil berhasil diperbarui.");

      setTimeout(() => {
        router.push("/admin/profil");
        router.refresh();
      }, 800);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan profil."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#285642] focus:ring-2 focus:ring-[#285642]/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-gray-700";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f6f4]">
        <div className="flex items-center gap-3 text-sm font-medium text-gray-500">
          <Loader2 className="animate-spin" size={20} />
          Memuat data profil...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f6f4] p-4 md:p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-7">
          <Link
            href="/admin/profil"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#102f26]"
          >
            <ArrowLeft size={16} />
            Kembali ke Profil
          </Link>

          <h1 className="text-2xl font-bold text-[#102f26] md:text-3xl">
            Edit Profil Admin
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Perbarui informasi pribadi akun administrator Anda.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
        >
          <div className="border-b border-gray-100 px-6 py-5 md:px-8">
            <h2 className="font-bold text-gray-900">
              Informasi Akun
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Email akun digunakan untuk autentikasi dan tidak dapat
              diubah dari halaman ini.
            </p>
          </div>

          <div className="space-y-6 px-6 py-7 md:px-8">
            {/* Email */}
            <div>
              <label className={labelClass}>
                <span className="inline-flex items-center gap-2">
                  <Mail size={16} />
                  Email
                </span>
              </label>

              <input
                type="email"
                value={email}
                disabled
                className={`${inputClass} cursor-not-allowed bg-gray-100 text-gray-500`}
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Nama */}
              <div>
                <label htmlFor="full_name" className={labelClass}>
                  <span className="inline-flex items-center gap-2">
                    <User size={16} />
                    Nama Lengkap
                  </span>
                </label>

                <input
                  id="full_name"
                  type="text"
                  value={profile.full_name}
                  onChange={(e) =>
                    handleChange("full_name", e.target.value)
                  }
                  placeholder="Masukkan nama lengkap"
                  maxLength={150}
                  required
                  className={inputClass}
                />
              </div>

              {/* Telepon */}
              <div>
                <label htmlFor="phone" className={labelClass}>
                  <span className="inline-flex items-center gap-2">
                    <Phone size={16} />
                    Nomor Telepon
                  </span>
                </label>

                <input
                  id="phone"
                  type="tel"
                  value={profile.phone}
                  onChange={(e) =>
                    handleChange("phone", e.target.value)
                  }
                  placeholder="Contoh: 081234567890"
                  maxLength={30}
                  className={inputClass}
                />
              </div>

              {/* Pekerjaan */}
              <div>
                <label htmlFor="occupation" className={labelClass}>
                  <span className="inline-flex items-center gap-2">
                    <BriefcaseBusiness size={16} />
                    Pekerjaan
                  </span>
                </label>

                <input
                  id="occupation"
                  type="text"
                  value={profile.occupation}
                  onChange={(e) =>
                    handleChange("occupation", e.target.value)
                  }
                  placeholder="Masukkan pekerjaan"
                  maxLength={150}
                  className={inputClass}
                />
              </div>

              {/* Tanggal Lahir */}
              <div>
                <label htmlFor="birth_date" className={labelClass}>
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays size={16} />
                    Tanggal Lahir
                  </span>
                </label>

                <input
                  id="birth_date"
                  type="date"
                  value={profile.birth_date}
                  max={new Date().toLocaleDateString("en-CA")}
                  onChange={(e) =>
                    handleChange("birth_date", e.target.value)
                  }
                  className={inputClass}
                />
              </div>
            </div>

            {/* Alamat */}
            <div>
              <label htmlFor="address" className={labelClass}>
                <span className="inline-flex items-center gap-2">
                  <MapPin size={16} />
                  Alamat
                </span>
              </label>

              <textarea
                id="address"
                rows={4}
                value={profile.address}
                onChange={(e) =>
                  handleChange("address", e.target.value)
                }
                placeholder="Masukkan alamat lengkap"
                maxLength={1000}
                className={`${inputClass} resize-y`}
              />
            </div>

            {/* Feedback */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                {success}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50/70 px-6 py-5 sm:flex-row sm:justify-end md:px-8">
            <Link
              href="/admin/profil"
              className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
            >
              Batal
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102f26] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1b493b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Simpan Perubahan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
