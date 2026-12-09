
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  LayoutDashboard,
  UserRound,
  BookOpen,
  CalendarDays,
  LogOut,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import NotificationBell from "@/app/anggota/dashboard/NotificationBell";

export const metadata = {
  title: "Profil Saya | Portal Anggota",
  description: "Informasi profil anggota Yayasan Cakrawala Garda Indonesia.",
};

export const instant = false;

const menuItems = [
  {
    label: "Dashboard",
    href: "/anggota/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Profil Saya",
    href: "/anggota/profil",
    icon: UserRound,
  },
  {
    label: "Program Yayasan",
    href: "/program",
    icon: BookOpen,
  },
  {
    label: "Agenda Yayasan",
    href: "/agenda",
    icon: CalendarDays,
  },
];

function formatDate(date: string | null) {
  if (!date) return "Belum diisi";

  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) return "Belum diisi";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) return "A";

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return (
    words[0].charAt(0) + words[words.length - 1].charAt(0)
  ).toUpperCase();
}

function ProfileItem({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <div className="border-b border-[#e5e8e2] py-4 last:border-0">
      <p className="text-xs font-medium text-[#8a938d]">{label}</p>

      <p className="mt-2 break-words text-sm font-semibold text-[#26332e]">
        {value?.trim() || "Belum diisi"}
      </p>
    </div>
  );
}

export default async function MemberProfilePage() {
  await connection();

  // Client untuk autentikasi anggota.
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/anggota/login");
  }

  // Ambil data pendaftaran anggota terbaru.
  const { data: application, error: applicationError } = await supabase
    .from("membership_applications")
    .select(
      "status, education, institution, reason, cv_url, ktp_url, created_at"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (
    applicationError ||
    !application ||
    application.status !== "approved"
  ) {
    redirect("/anggota/login");
  }

  // Ambil data profil pribadi anggota.
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(
      "full_name, phone, avatar_url, address, occupation, birth_date"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Gagal mengambil profil anggota:", profileError);
  }

  // Buat signed URL dokumen melalui Admin Client di server.
  let cvUrl: string | null = null;
  let ktpUrl: string | null = null;

  try {
    const adminSupabase = createAdminClient();

    // Signed URL CV.
    if (application.cv_url?.trim()) {
      const { data: signedUrlData, error: signedUrlError } =
        await adminSupabase.storage
          .from("member-cvs")
          .createSignedUrl(application.cv_url, 300, {
            download: true,
          });

      if (signedUrlError) {
        console.error("Gagal membuat URL CV:", signedUrlError);
      } else {
        cvUrl = signedUrlData?.signedUrl ?? null;
      }
    }

    // Signed URL KTP.
    if (application.ktp_url?.trim()) {
      const { data: signedUrlData, error: signedUrlError } =
        await adminSupabase.storage
          .from("member-ktps")
          .createSignedUrl(application.ktp_url, 300);

      if (signedUrlError) {
        console.error("Gagal membuat URL KTP:", signedUrlError);
      } else {
        ktpUrl = signedUrlData?.signedUrl ?? null;
      }
    }
  } catch (error) {
    console.error("Kesalahan akses dokumen anggota:", error);
  }

  const name =
    profile?.full_name || user.user_metadata?.full_name || "Anggota";

  // Dua inisial dari nama depan dan nama belakang.
  const initials = getInitials(name);

  const isProfileActive = true;

  return (
    <main className="min-h-screen bg-[#F7F7F2] lg:flex">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden w-[203px] shrink-0 flex-col bg-[#153F32] text-white lg:sticky lg:top-0 lg:flex lg:h-screen">

        {/* LOGO / NAMA YAYASAN */}
        <div className="border-b border-white/10 px-5 py-6">
          <p className="text-[9px] font-bold tracking-[0.25em] text-[#D8B76A]">
            YAYASAN
          </p>

          <h1 className="mt-2 text-[15px] font-extrabold leading-snug">
            CAKRAWALA GARDA
            <br />
            INDONESIA
          </h1>
        </div>

        {/* LABEL MENU */}
        <div className="px-5 pb-2 pt-5">
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
            MENU UTAMA
          </p>
        </div>

        {/* NAVIGASI */}
        <nav className="flex flex-1 flex-col gap-1 px-3 pb-4">
          {menuItems.map((item) => {
            const isActive = item.href === "/anggota/profil";
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[11px] font-semibold transition ${
                  isActive
                    ? "bg-[#D8B76A] text-[#153F32] shadow-sm"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={15} strokeWidth={1.8} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* PROFIL ANGGOTA DAN LOGOUT */}
        <div className="border-t border-white/10 px-3 py-4">
          <div className="mb-3 flex items-center gap-2.5 rounded-xl bg-white/5 p-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#D8B76A] text-[10px] font-bold">
              {profile?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt="Foto profil anggota"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="!text-white">{initials}</span>
              )}
            </div>

            <div className="min-w-0">
              <p className="truncate text-[10px] font-semibold text-white">
                {name}
              </p>

              <p className="mt-0.5 text-[8px] text-white/50">
                Anggota Aktif
              </p>
            </div>
          </div>

          <form action="/anggota/logout" method="POST">
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2.5 text-left text-[11px] font-medium text-white/75 transition hover:bg-white/10 hover:text-white"
            >
              <LogOut size={15} />
              Keluar dari Akun
            </button>
          </form>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="min-w-0 flex-1">

        {/* TOPBAR */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E8EAE5] bg-white/95 px-4 py-3 backdrop-blur sm:px-6">

          <div className="flex min-w-0 items-center gap-3">

            {/* HAMBURGER MENU MOBILE */}
            <details className="group relative lg:hidden">
              <summary
                aria-label="Buka menu navigasi"
                className="flex h-9 w-9 cursor-pointer list-none flex-col items-center justify-center gap-[5px] rounded-xl border border-[#E8EAE5] bg-white transition hover:bg-[#F7F7F2] [&::-webkit-details-marker]:hidden"
              >
                <span className="h-0.5 w-5 rounded-full bg-[#153F32] transition group-open:translate-y-[7px] group-open:rotate-45" />
                <span className="h-0.5 w-5 rounded-full bg-[#153F32] transition group-open:opacity-0" />
                <span className="h-0.5 w-5 rounded-full bg-[#153F32] transition group-open:-translate-y-[7px] group-open:-rotate-45" />
              </summary>

              {/* SIDEBAR MOBILE */}
              <div className="absolute left-0 top-[calc(100%+14px)] z-50 flex max-h-[calc(100dvh-90px)] w-[240px] flex-col overflow-y-auto rounded-2xl bg-[#153F32] text-white shadow-2xl">

                {/* HEADER MOBILE */}
                <div className="border-b border-white/10 px-5 py-6">
                  <p className="text-[9px] font-bold tracking-[0.25em] text-[#D8B76A]">
                    YAYASAN
                  </p>

                  <h2 className="mt-2 text-[15px] font-extrabold leading-snug">
                    CAKRAWALA GARDA
                    <br />
                    INDONESIA
                  </h2>
                </div>

                {/* LABEL MENU */}
                <div className="px-5 pb-2 pt-5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/40">
                    MENU UTAMA
                  </p>
                </div>

                {/* NAVIGASI MOBILE */}
                <nav className="flex flex-col gap-1 px-3 pb-5">
                  {menuItems.map((item) => {
                    const isActive = item.href === "/anggota/profil";
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[11px] font-semibold transition ${
                          isActive
                            ? "bg-[#D8B76A] text-[#153F32] shadow-sm"
                            : "text-white/80 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <Icon size={15} strokeWidth={1.8} />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>

                {/* PROFIL ANGGOTA MOBILE */}
                <div className="mt-auto border-t border-white/10 px-3 py-4">
                  <div className="mb-3 flex items-center gap-2.5 rounded-xl bg-white/5 p-2.5">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#D8B76A] text-[10px] font-bold">
                      {profile?.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={profile.avatar_url}
                          alt="Foto profil anggota"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="!text-white">{initials}</span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-semibold text-white">
                        {name}
                      </p>

                      <p className="mt-0.5 text-[8px] text-white/50">
                        Anggota Aktif
                      </p>
                    </div>
                  </div>

                  <form action="/anggota/logout" method="POST">
                    <button
                      type="submit"
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2.5 text-left text-[11px] font-medium text-white/75 transition hover:bg-white/10 hover:text-white"
                    >
                      <LogOut size={15} />
                      Keluar dari Akun
                    </button>
                  </form>
                </div>
              </div>
            </details>

            {/* JUDUL HEADER */}
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#26332E]">
                Halaman Profil Anggota
              </h2>
            </div>
          </div>

          {/* NOTIFICATION DAN NAMA ANGGOTA */}
          <div className="flex shrink-0 items-center gap-3">
            <NotificationBell />

            <div className="hidden text-right sm:block">
              <p className="text-[11px] font-semibold text-[#26332E]">
                {name}
              </p>

              <p className="mt-0.5 text-[9px] text-[#6B756F]">
                Anggota Aktif
              </p>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="mx-auto max-w-7xl space-y-7 px-5 py-8 sm:px-8">

          {/* PAGE HEADER */}
          <div>
            <h1 className="mt-2 text-3xl font-bold text-[#153F32]">
              Profil Saya
            </h1>

            <p className="mt-2 text-sm leading-7 text-[#6B756F]">
              Informasi identitas dan data pendaftaran sebagai anggota
              Yayasan Cakrawala Garda Indonesia.
            </p>
          </div>

          {/* PROFILE CARD */}
          <div className="rounded-2xl border border-[#E8EAE5] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-5 border-b border-[#E8EAE5] pb-6 sm:flex-row sm:items-center">

              {/* PROFILE AVATAR */}
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#153F32] text-2xl font-bold">
                {profile?.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.avatar_url}
                    alt="Foto profil"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="!text-white">{initials}</span>
                )}
              </div>

              <div className="flex-1">
                <h2 className="text-xl font-bold text-[#153F32]">
                  {name}
                </h2>

                <p className="mt-1 text-sm text-[#6B756F]">
                  {user.email || "Email tidak tersedia"}
                </p>

                <span className="mt-3 inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                  Anggota Aktif
                </span>
              </div>

              <Link
                href="/anggota/profil/edit"
                className="inline-flex items-center justify-center rounded-lg bg-[#153F32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102F26]"
              >
                Edit Profil
              </Link>
            </div>

            {/* INFORMASI PRIBADI */}
            <div className="pt-7">
              <div className="mb-3">
                <h3 className="font-bold text-[#153F32]">
                  Informasi Pribadi
                </h3>

                <p className="mt-1 text-sm text-[#6B756F]">
                  Informasi dasar mengenai identitas anggota.
                </p>
              </div>

              <div className="grid gap-x-10 sm:grid-cols-2">
                <ProfileItem
                  label="Nama Lengkap"
                  value={profile?.full_name || name}
                />

                <ProfileItem
                  label="Alamat Email"
                  value={user.email || null}
                />

                <ProfileItem
                  label="Nomor WhatsApp"
                  value={profile?.phone}
                />

                <ProfileItem
                  label="Tanggal Lahir"
                  value={formatDate(profile?.birth_date ?? null)}
                />

                <ProfileItem
                  label="Pekerjaan"
                  value={profile?.occupation}
                />

                <div className="sm:col-span-2">
                  <ProfileItem
                    label="Alamat Lengkap"
                    value={profile?.address}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* INFORMASI PENDAFTARAN */}
          <div className="rounded-2xl border border-[#E8EAE5] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-5 border-b border-[#E8EAE5] pb-5">
              <h3 className="font-bold text-[#153F32]">
                Informasi Pendaftaran Anggota
              </h3>

              <p className="mt-1 text-sm leading-6 text-[#6B756F]">
                Data yang kamu berikan ketika mengajukan pendaftaran
                keanggotaan Yayasan Cakrawala Garda Indonesia.
              </p>
            </div>

            <div className="grid gap-x-10 sm:grid-cols-2">
              <ProfileItem
                label="Pendidikan Terakhir"
                value={application.education}
              />

              <ProfileItem
                label="Instansi / Institusi"
                value={application.institution}
              />

              <div className="sm:col-span-2">
                <ProfileItem
                  label="Alasan Bergabung"
                  value={application.reason}
                />
              </div>
            </div>

            {/* CV */}
            <div className="mt-5 rounded-xl border border-[#E8EAE5] bg-[#F7F7F2] p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-[#8A938D]">
                    Curriculum Vitae (CV)
                  </p>

                  <p className="mt-2 text-sm font-semibold text-[#26332E]">
                    {application.cv_url
                      ? cvUrl
                        ? "CV berhasil tersedia"
                        : "CV terdaftar, tetapi belum dapat diakses"
                      : "Tidak ada CV yang diunggah"}
                  </p>

                  <p className="mt-1 text-xs text-[#8A938D]">
                    Dokumen CV yang disertakan ketika mendaftar.
                  </p>
                </div>

                {cvUrl && (
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#153F32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102F26]"
                  >
                    Lihat / Unduh CV
                  </a>
                )}
              </div>
            </div>

            {/* KTP */}
            <div className="mt-4 rounded-xl border border-[#E8EAE5] bg-[#F7F7F2] p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-[#8A938D]">
                    Kartu Tanda Penduduk (KTP)
                  </p>

                  <p className="mt-2 text-sm font-semibold text-[#26332E]">
                    {application.ktp_url
                      ? ktpUrl
                        ? "Dokumen KTP berhasil tersedia"
                        : "KTP terdaftar, tetapi belum dapat diakses"
                      : "Tidak ada KTP yang diunggah"}
                  </p>

                  <p className="mt-1 text-xs text-[#8A938D]">
                    Dokumen identitas yang disertakan ketika mendaftar.
                  </p>
                </div>

                {ktpUrl && (
                  <a
                    href={ktpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#153F32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102F26]"
                  >
                    Lihat KTP
                  </a>
                )}
              </div>

              <p className="mt-4 border-t border-[#E5E8E2] pt-3 text-xs leading-5 text-[#8A938D]">
                Dokumen KTP bersifat pribadi dan hanya dapat diakses
                melalui tautan sementara yang dibuat secara aman.
              </p>
            </div>

            <p className="mt-5 text-xs leading-6 text-[#8A938D]">
              Informasi pendaftaran merupakan data yang disimpan saat
              pengajuan keanggotaan. Untuk perubahan data pribadi,
              gunakan tombol Edit Profil.
            </p>
          </div>

          {/* SECURITY CARD */}
          <div className="rounded-2xl border border-[#E8EAE5] bg-white p-6 shadow-sm sm:p-8">
            <h3 className="font-bold text-[#153F32]">
              Keamanan Akun
            </h3>

            <p className="mt-2 text-sm leading-7 text-[#6B756F]">
              Lindungi akun anggota dengan memperbarui password secara berkala.
              Kamu dapat mengubah password akun melalui halaman keamanan akun.
            </p>

            <Link
              href="/anggota/profil/keamanan"
              className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#153F32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102F26]"
            >
              Ubah Password
            </Link>
          </div>

          {/* MOBILE LOGOUT */}
          <div className="pb-6 lg:hidden">
            <form action="/anggota/logout" method="POST">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={16} />
                Keluar dari Akun
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
