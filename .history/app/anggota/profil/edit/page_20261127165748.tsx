
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type ProfileForm = {
  name: string;
  phone: string;
  birthDate: string;
  occupation: string;
  address: string;
};

const initialForm: ProfileForm = {
  name: "",
  phone: "",
  birthDate: "",
  occupation: "",
  address: "",
};

const inputClass =
  "w-full rounded-lg border border-[#e5e8e2] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10 disabled:bg-[#f7f7f2]";

export default function EditMemberProfilePage() {
  const router = useRouter();
  const supabase = createClient();

  const [formData, setFormData] = useState<ProfileForm>(initialForm);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          router.replace("/anggota/login");
          return;
        }

        setEmail(user.email ?? "");

        const { data: application, error: applicationError } =
          await supabase
            .from("membership_applications")
            .select("status, address")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (
          applicationError ||
          !application ||
          application.status !== "approved"
        ) {
          router.replace("/anggota/login");
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select(
            "full_name, phone, address, occupation, birth_date"
          )
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) {
          throw profileError;
        }

        setFormData({
          name:
            profile?.full_name ||
            user.user_metadata?.full_name ||
            "",
          phone:
            profile?.phone ||
            user.user_metadata?.phone ||
            "",
          birthDate: profile?.birth_date || "",
          occupation: profile?.occupation || "",
          address:
            profile?.address ||
            application.address ||
            "",
        });
      } catch (err) {
        console.error("Gagal memuat profil:", err);
        setError("Gagal memuat informasi profil. Silakan coba kembali.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router, supabase]);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.name.trim()) {
      setError("Nama lengkap wajib diisi.");
      return;
    }

    if (!formData.phone.trim()) {
      setError("Nomor WhatsApp wajib diisi.");
      return;
    }

    if (!/^[0-9+\-\s()]{8,20}$/.test(formData.phone.trim())) {
      setError("Format nomor WhatsApp tidak valid.");
      return;
    }

    if (formData.birthDate) {
      const selectedDate = new Date(
        `${formData.birthDate}T00:00:00`
      );

      if (
        Number.isNaN(selectedDate.getTime()) ||
        selectedDate > new Date()
      ) {
        setError("Tanggal lahir tidak boleh melebihi hari ini.");
        return;
      }
    }

    setSaving(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/anggota/login");
        return;
      }

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          full_name: formData.name.trim(),
          phone: formData.phone.trim(),
          birth_date: formData.birthDate || null,
          occupation: formData.occupation.trim() || null,
          address: formData.address.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (updateError) {
        console.error("Gagal menyimpan profil:", updateError);
        throw updateError;
      }

      setSuccess("Profil berhasil diperbarui.");

      router.refresh();

      setTimeout(() => {
        router.push("/anggota/profil");
      }, 1000);
    } catch (err) {
      console.error("Simpan profil error:", err);
      setError(
        "Gagal menyimpan perubahan profil. Silakan coba kembali."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f7f2] px-5">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#e5e8e2] border-t-[#153f32]" />
          <p className="mt-4 text-sm text-[#6b756f]">
            Memuat informasi profil...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      <div className="container py-10">
        <div className="mx-auto max-w-4xl space-y-6">

          {/* HEADER */}
          <div>
            <Link
              href="/anggota/profil"
              className="text-sm font-semibold text-[#6b756f] transition hover:text-[#153f32]"
            >
              ← Kembali ke Profil
            </Link>

            <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-[#b18d42]">
              Area Anggota
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#153f32]">
              Edit Profil
            </h1>

            <p className="mt-2 text-sm leading-7 text-[#6b756f]">
              Perbarui informasi pribadi yang terdaftar pada akun
              keanggotaan Yayasan Cakrawala Garda Indonesia.
            </p>
          </div>

          {/* FORM CARD */}
          <div className="rounded-2xl border border-[#e5e8e2] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-7 border-b border-[#e5e8e2] pb-5">
              <h2 className="font-bold text-[#153f32]">
                Informasi Pribadi
              </h2>

              <p className="mt-1 text-sm text-[#6b756f]">
                Pastikan informasi yang kamu masukkan sudah benar.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="grid gap-5 sm:grid-cols-2">

                {/* NAMA */}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-semibold text-[#26332e]"
                  >
                    Nama Lengkap
                  </label>

                  <input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Masukkan nama lengkap"
                    maxLength={100}
                    required
                  />
                </div>

                {/* EMAIL */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-[#26332e]"
                  >
                    Email
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={email}
                    disabled
                    className={inputClass}
                  />

                  <p className="mt-2 text-xs text-[#8a938d]">
                    Email merupakan identitas akun dan tidak dapat
                    diubah melalui formulir ini.
                  </p>
                </div>

                {/* PHONE */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-semibold text-[#26332e]"
                  >
                    Nomor WhatsApp
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Contoh: 081234567890"
                    maxLength={20}
                    required
                  />
                </div>

                {/* BIRTH DATE */}
                <div>
                  <label
                    htmlFor="birthDate"
                    className="mb-2 block text-sm font-semibold text-[#26332e]"
                  >
                    Tanggal Lahir
                  </label>

                  <input
                    id="birthDate"
                    name="birthDate"
                    type="date"
                    value={formData.birthDate}
                    onChange={handleChange}
                    max={new Date().toLocaleDateString("en-CA")}
                    className={inputClass}
                  />
                </div>

                {/* OCCUPATION */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="occupation"
                    className="mb-2 block text-sm font-semibold text-[#26332e]"
                  >
                    Pekerjaan
                  </label>

                  <input
                    id="occupation"
                    name="occupation"
                    value={formData.occupation}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Masukkan pekerjaan"
                    maxLength={100}
                  />
                </div>

                {/* ADDRESS */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="address"
                    className="mb-2 block text-sm font-semibold text-[#26332e]"
                  >
                    Alamat Lengkap
                  </label>

                  <textarea
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows={4}
                    maxLength={1000}
                    className={`${inputClass} resize-none`}
                    placeholder="Masukkan alamat lengkap"
                  />
                </div>
              </div>

              {/* ACTIONS */}
              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#e5e8e2] pt-6 sm:flex-row sm:justify-end">
                <Link
                  href="/anggota/profil"
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#e5e8e2] px-6 py-3 text-sm font-semibold text-[#6b756f] transition hover:bg-[#f7f7f2]"
                >
                  Batal
                </Link>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#153f32] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>

          {/* INFORMATION */}
          <div className="rounded-2xl border border-[#e5e8e2] bg-white p-6">
            <h3 className="font-bold text-[#153f32]">
              Informasi Keamanan
            </h3>

            <p className="mt-2 text-sm leading-7 text-[#6b756f]">
              Perubahan profil hanya berlaku untuk akun yang sedang
              login. Email akun tidak diubah melalui halaman ini.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
