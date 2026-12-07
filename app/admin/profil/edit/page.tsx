
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Camera,
  ImagePlus,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  User,
  Upload,
  X,
  CheckCircle2,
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

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function EditAdminProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<ProfileData>(initialProfile);
  const [email, setEmail] = useState("");

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [photoSuccess, setPhotoSuccess] = useState("");

  // Membersihkan URL preview sementara agar tidak membebani memori.
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Mengambil data profil administrator.
  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/admin/profile", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error ||
            result.message ||
            "Gagal mengambil data profil."
          );
        }

        const data = result.profile;

        setProfile({
          full_name: data?.full_name || "",
          phone: data?.phone || "",
          address: data?.address || "",
          occupation: data?.occupation || "",
          birth_date: data?.birth_date || "",
        });

        setEmail(result.email || data?.email || "");
        setAvatarUrl(data?.avatar_url || null);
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

  // Mengubah data form.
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

  // Memilih foto profil.
  function handlePhotoChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setPhotoError("");
    setPhotoSuccess("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setPhotoError(
        "Format foto harus JPG, PNG, atau WebP."
      );

      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setPhotoError(
        "Ukuran foto maksimal 5 MB."
      );

      event.target.value = "";
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  // Membatalkan foto yang dipilih.
  function cancelSelectedPhoto() {
    setSelectedFile(null);
    setPreviewUrl(null);
    setPhotoError("");
    setPhotoSuccess("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // Upload foto ke Supabase melalui API POST.
  async function handleUploadPhoto() {
    if (!selectedFile) {
      setPhotoError("Silakan pilih foto terlebih dahulu.");
      return;
    }

    setUploading(true);
    setPhotoError("");
    setPhotoSuccess("");

    try {
      const formData = new FormData();

      formData.append("file", selectedFile);

      const response = await fetch("/api/admin/profile", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error ||
          result.message ||
          "Gagal mengunggah foto profil."
        );
      }

      // Memperbarui foto profil setelah upload berhasil.
      setAvatarUrl(result.avatar_url);
      setSelectedFile(null);
      setPreviewUrl(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setPhotoSuccess("Foto profil berhasil diperbarui.");

      router.refresh();
    } catch (err) {
      setPhotoError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengunggah foto."
      );
    } finally {
      setUploading(false);
    }
  }

  // Menyimpan informasi pribadi.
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

    if (selectedFile) {
      setError(
        "Silakan upload atau batalkan foto yang dipilih terlebih dahulu."
      );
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
        throw new Error(
          result.error ||
          result.message ||
          "Gagal menyimpan profil."
        );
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

  const displayedAvatar = previewUrl || avatarUrl;

  const initial =
    profile.full_name.trim().charAt(0).toUpperCase() ||
    email.split("@")[0]?.charAt(0).toUpperCase() ||
    "A";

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
    <main className="min-h-screen bg-[#f5f6f4] px-4 py-7 md:px-8 md:py-10">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-7">
          <Link
            href="/admin/profil"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#102f26]"
          >
            <ArrowLeft size={16} />
            Kembali ke Profil
          </Link>

          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#a58b50]">
            Pengaturan Akun
          </p>

          <h1 className="text-2xl font-bold text-[#102f26] md:text-3xl">
            Edit Profil Admin
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Perbarui foto dan informasi pribadi akun administrator Anda.
          </p>
        </div>

        {/* Profile Picture Card */}
        <section className="mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

          <div className="border-b border-gray-100 px-6 py-5 md:px-8">
            <h2 className="font-bold text-gray-900">
              Foto Profil
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Gunakan foto yang jelas agar mudah dikenali.
            </p>
          </div>

          <div className="flex flex-col gap-6 px-6 py-7 sm:flex-row sm:items-center md:px-8">

            {/* Avatar Preview */}
            <div className="relative mx-auto shrink-0 sm:mx-0">
              {displayedAvatar ? (
                <img
                  src={displayedAvatar}
                  alt="Preview foto profil"
                  className="h-32 w-32 rounded-2xl border border-gray-200 bg-gray-50 object-cover shadow-sm"
                />
              ) : (
                <div className="flex h-32 w-32 items-center justify-center rounded-2xl border border-[#e8d9ae] bg-[#d8b76a] text-5xl font-bold text-[#173d30] shadow-sm">
                  {initial}
                </div>
              )}

              <div className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-[#173d30] text-white shadow-sm">
                <Camera size={17} />
              </div>
            </div>

            {/* Upload Controls */}
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-gray-900">
                Ubah Foto Profil
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-gray-500">
                Pilih foto baru dari perangkat Anda. Foto akan
                ditampilkan pada halaman profil administrator.
              </p>

              <p className="mt-2 text-xs text-gray-400">
                JPG, PNG, atau WebP · Maksimal 5 MB
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="hidden"
              />

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  <ImagePlus size={17} />
                  {avatarUrl || previewUrl
                    ? "Pilih Foto"
                    : "Pilih Foto Profil"}
                </button>

                {selectedFile && (
                  <>
                    <button
                      type="button"
                      onClick={handleUploadPhoto}
                      disabled={uploading}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#173d30] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24523f] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {uploading ? (
                        <>
                          <Loader2
                            size={16}
                            className="animate-spin"
                          />
                          Mengunggah...
                        </>
                      ) : (
                        <>
                          <Upload size={16} />
                          Upload Foto
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={cancelSelectedPhoto}
                      disabled={uploading}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                      <X size={16} />
                      Batal
                    </button>
                  </>
                )}
              </div>

              {selectedFile && (
                <p className="mt-3 break-all text-xs text-gray-500">
                  File dipilih: {selectedFile.name}
                </p>
              )}

              {photoError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {photoError}
                </div>
              )}

              {photoSuccess && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                  <CheckCircle2 size={17} />
                  {photoSuccess}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Personal Information Form */}
        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
        >
          <div className="border-b border-gray-100 px-6 py-5 md:px-8">
            <h2 className="font-bold text-gray-900">
              Informasi Pribadi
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
              disabled={saving || uploading}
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
    </main>
  );
}
