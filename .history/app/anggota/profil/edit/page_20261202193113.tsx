
"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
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

const menuItems = [
  { label: "Dashboard", href: "/anggota/dashboard", icon: "⌂" },
  { label: "Profil Saya", href: "/anggota/profil", icon: "♙" },
  { label: "Program Yayasan", href: "/program", icon: "▤" },
  { label: "Kegiatan Yayasan", href: "/kegiatan", icon: "▣" },
];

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
  const supabase = useMemo(() => createClient(), []);

  const [formData, setFormData] = useState<ProfileForm>(initialForm);
  const [email, setEmail] = useState("");
  const [memberName, setMemberName] = useState("Anggota");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const initial = memberName.trim().charAt(0).toUpperCase() || "A";

  useEffect(() => {
    let isMounted = true;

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
          await supabase.auth.signOut();
          router.replace("/anggota/login");
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select(
            "full_name, phone, avatar_url, address, occupation, birth_date"
          )
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) throw profileError;

        const name =
          profile?.full_name || user.user_metadata?.full_name || "Anggota";

        if (!isMounted) return;

        setEmail(user.email ?? "");
        setMemberName(name);
        setAvatarUrl(profile?.avatar_url || null);

        setFormData({
          name,
          phone: profile?.phone || user.user_metadata?.phone || "",
          birthDate: profile?.birth_date || "",
          occupation: profile?.occupation || "",
          address: profile?.address || application.address || "",
        });
      } catch (err) {
        console.error("Gagal memuat profil:", err);

        if (isMounted) {
          setError("Gagal memuat informasi profil. Silakan coba kembali.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [router, supabase]);

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    const name = formData.name.trim();
    const phone = formData.phone.trim();
    const address = formData.address.trim();

    if (!name) {
      setError("Nama lengkap wajib diisi.");
      return;
    }

    if (!phone) {
      setError("Nomor WhatsApp wajib diisi.");
      return;
    }

    if (!/^[0-9+\-\s()]{8,20}$/.test(phone)) {
      setError("Format nomor WhatsApp tidak valid.");
      return;
    }

    if (formData.birthDate) {
      const selectedDate = new Date(`${formData.birthDate}T00:00:00`);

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

      // Periksa status keanggotaan sebelum menyimpan.
      const { data: application, error: applicationError } =
        await supabase
          .from("membership_applications")
          .select("id, status")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

      if (
        applicationError ||
        !application ||
        application.status !== "approved"
      ) {
        await supabase.auth.signOut();
        router.replace("/anggota/login");
        return;
      }

      // 1. Perbarui profil anggota.
      const { error: profileUpdateError } = await supabase
        .from("profiles")
        .update({
          full_name: name,
          phone,
          birth_date: formData.birthDate || null,
          occupation: formData.occupation.trim() || null,
          address: address || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (profileUpdateError) {
        throw profileUpdateError;
      }

      // 2. Sinkronkan data pendaftaran anggota terbaru.
      const { error: applicationUpdateError } = await supabase
        .from("membership_applications")
        .update({
          full_name: name,
          phone,
          address: address || null,
        })
        .eq("id", application.id)
        .eq("user_id", user.id);

      if (applicationUpdateError) {
        console.error(
          "Gagal menyinkronkan data pendaftaran:",
          applicationUpdateError
        );

        throw new Error(
          "Profil tersimpan, tetapi data pendaftaran belum berhasil disinkronkan. Silakan coba simpan kembali."
        );
      }

      setMemberName(name);
      setSuccess("Profil berhasil diperbarui.");

      router.refresh();
      router.push("/anggota/profil");
    } catch (err) {
      console.error("Simpan profil error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan perubahan profil. Silakan coba kembali."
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
    <main className="min-h-screen bg-[#F7F7F2] lg:flex">
      <aside className="flex w-full flex-col bg-[#153F32] text-white lg:sticky lg:top-0 lg:h-screen lg:w-[270px] lg:shrink-0">
        <div className="border-b border-white/10 px-7 py-8">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#D8B76A]">
            YAYASAN
          </p>
          <h1 className="mt-2 text-xl font-bold leading-snug">
            CAKRAWALA GARDA INDONESIA
          </h1>
          <p className="mt-2 text-xs text-white/60">Member Portal</p>
        </div>

        <nav className="flex gap-2 overflow-x-auto p-4 lg:flex-1 lg:flex-col lg:overflow-visible">
          {menuItems.map((item) => {
            const isActive = item.href === "/anggota/profil";

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#D8B76A] text-white"
                    : "text-white hover:bg-white/10"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-white/10 p-5 lg:block">
          <form action="/anggota/logout" method="POST">
            <button
              type="submit"
              className="w-full rounded-xl px-4 py-3 text-left text-sm font-medium text-white transition hover:bg-white/10"
            >
              ↪ Keluar dari Akun
            </button>
          </form>
        </div>
      </aside>

      <section className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs text-[#8A938E]">Portal Anggota</p>
            <h2 className="mt-1 text-lg font-bold text-[#26332E]">
              Edit Profil
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-[#26332E]">
                {memberName}
              </p>
              <p className="text-xs text-[#6B756F]">Anggota</p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-[#153F32] text-lg font-bold text-white">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt="Foto profil anggota"
                  className="h-full w-full object-cover"
                />
              ) : (
                initial
              )}
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-6 px-5 py-8 sm:px-8">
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
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
              >
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="grid gap-5 sm:grid-cols-2">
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

          <div className="rounded-2xl border border-[#e5e8e2] bg-white p-6 shadow-sm">
            <h3 className="font-bold text-[#153f32]">
              Informasi Keamanan
            </h3>
            <p className="mt-2 text-sm leading-7 text-[#6b756f]">
              Perubahan profil hanya berlaku untuk akun yang sedang
              login. Nama, nomor WhatsApp, dan alamat juga disinkronkan
              dengan data pendaftaran anggota. Email akun tidak diubah
              melalui halaman ini.
            </p>
          </div>

          <div className="pb-6 lg:hidden">
            <form action="/anggota/logout" method="POST">
              <button
                type="submit"
                className="w-full rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                Keluar dari Akun
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
