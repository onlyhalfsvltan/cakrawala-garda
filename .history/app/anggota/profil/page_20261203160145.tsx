
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata = {
  title: "Profil Saya | Portal Anggota",
  description: "Informasi profil anggota Yayasan Cakrawala Garda Indonesia.",
};

export const instant = false;

const menuItems = [
  { label: "Dashboard", href: "/anggota/dashboard", icon: "⌂" },
  { label: "Profil Saya", href: "/anggota/profil", icon: "♙" },
  { label: "Program Yayasan", href: "/program", icon: "▤" },
  { label: "Kegiatan Yayasan", href: "/kegiatan", icon: "▣" },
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
      "status, education, institution, reason, cv_url, created_at"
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

  // Buat signed URL CV menggunakan Admin Client di server.
  let cvUrl: string | null = null;

  if (application.cv_url?.trim()) {
    try {
      const adminSupabase = createAdminClient();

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
    } catch (error) {
      console.error("Kesalahan akses CV:", error);
    }
  }

  const name =
    profile?.full_name || user.user_metadata?.full_name || "Anggota";

  const initial = name.trim().charAt(0).toUpperCase() || "A";

  return (
    <main className="min-h-screen bg-[#F7F7F2] lg:flex">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden w-[270px] shrink-0 flex-col bg-[#153F32] text-white lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="border-b border-white/10 px-7 py-8">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#D8B76A]">
            YAYASAN
          </p>

          <h1 className="mt-2 text-xl font-bold leading-snug">
            CAKRAWALA GARDA INDONESIA
          </h1>

          <p className="mt-2 text-xs text-white/60">
            Member Portal
          </p>
        </div>

        <div className="px-6 pb-2 pt-7">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
            Menu Utama
          </p>
        </div>

        <nav className="flex flex-1 flex-col gap-2 overflow-y-auto px-4 pb-4">
          {menuItems.map((item) => {
            const isActive = item.href === "/anggota/profil";

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#D8B76A] text-[#153F32]"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-5">
          <div className="mb-4 flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#D8B76A] text-sm font-bold text-[#153F32]">
              {profile?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt="Foto profil anggota"
                  className="h-full w-full object-cover"
                />
              ) : (
                initial
              )}
            </div>

            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">
                {name}
              </p>
              <p className="mt-1 text-[10px] text-white/50">
                Anggota Aktif
              </p>
            </div>
          </div>

          <form action="/anggota/logout" method="POST">
            <button
              type="submit"
              className="w-full rounded-xl px-4 py-3 text-left text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              ↪ Keluar dari Akun
            </button>
          </form>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="min-w-0 flex-1">
        {/* TOPBAR */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {/* HAMBURGER MENU MOBILE */}
            <details className="group relative lg:hidden">
              <summary
                aria-label="Buka menu navigasi"
                className="flex h-10 w-10 cursor-pointer list-none flex-col items-center justify-center gap-[5px] rounded-xl border border-[#E8EAE5] bg-white transition hover:bg-[#F7F7F2] [&::-webkit-details-marker]:hidden"
              >
                <span className="h-0.5 w-5 rounded-full bg-[#153F32] transition group-open:translate-y-[7px] group-open:rotate-45" />
                <span className="h-0.5 w-5 rounded-full bg-[#153F32] transition group-open:opacity-0" />
                <span className="h-0.5 w-5 rounded-full bg-[#153F32] transition group-open:-translate-y-[7px] group-open:-rotate-45" />
              </summary>

              {/* DROPDOWN MENU */}
              <div className="absolute left-0 top-[calc(100%+14px)] z-50 w-[min(280px,calc(100vw-32px))] rounded-2xl border border-[#E8EAE5] bg-white p-3 shadow-xl">
                <div className="border-b border-[#EEF0EB] px-3 pb-3 pt-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B18D42]">
                    MEMBER AREA
                  </p>

                  <p className="mt-1 truncate text-sm font-bold text-[#153F32]">
                    {name}
                  </p>
                </div>

                <nav className="mt-2 flex flex-col gap-1">
                  {menuItems.map((item) => {
                    const isActive = item.href === "/anggota/profil";

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                          isActive
                            ? "bg-[#153F32] text-white"
                            : "text-[#536159] hover:bg-[#F3F5F0] hover:text-[#153F32]"
                        }`}
                      >
                        <span className="text-lg">{item.icon}</span>
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>

                <div className="mt-2 border-t border-[#EEF0EB] pt-2">
                  <form action="/anggota/logout" method="POST">
                    <button
                      type="submit"
                      className="w-full rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      ↪ Keluar dari Akun
                    </button>
                  </form>
                </div>
              </div>
            </details>

            <div className="min-w-0">
              <p className="truncate text-xs text-[#8A938E]">
                Portal Anggota
              </p>

              <h2 className="mt-1 text-lg font-bold text-[#26332E]">
                Profil Saya
              </h2>
            </div>
          </div>

          {/* MEMBER PROFILE */}
          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-[#26332E]">
                {name}
              </p>

              <p className="text-xs text-[#6B756F]">
                Anggota Aktif
              </p>
            </div>

            <Link
              href="/anggota/profil"
              aria-label="Buka profil saya"
              className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-[#D8B76A] bg-[#153F32] text-lg font-bold text-white"
            >
              {profile?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar_url}
                  alt="Foto profil anggota"
                  className="h-full w-full object-cover"
                />
              ) : (
                initial
              )}
            </Link>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-7 px-5 py-8 sm:px-8">
          {/* PAGE HEADER */}
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[#b18d42]">
              Area Anggota
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#153f32]">
              Profil Saya
            </h1>

            <p className="mt-2 text-sm leading-7 text-[#6b756f]">
              Informasi identitas dan data pendaftaran sebagai anggota
              Yayasan Cakrawala Garda Indonesia.
            </p>
          </div>

          {/* PROFILE CARD */}
          <div className="rounded-2xl border border-[#e5e8e2] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-5 border-b border-[#e5e8e2] pb-6 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#153f32] text-3xl font-bold text-white">
                {profile?.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.avatar_url}
                    alt="Foto profil"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initial
                )}
              </div>

              <div className="flex-1">
                <h2 className="text-xl font-bold text-[#153f32]">
                  {name}
                </h2>

                <p className="mt-1 text-sm text-[#6b756f]">
                  {user.email || "Email tidak tersedia"}
                </p>

                <span className="mt-3 inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                  Anggota Aktif
                </span>
              </div>

              <Link
                href="/anggota/profil/edit"
                className="inline-flex items-center justify-center rounded-lg bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102f26]"
              >
                Edit Profil
              </Link>
            </div>

            {/* INFORMASI PRIBADI */}
            <div className="pt-7">
              <div className="mb-3">
                <h3 className="font-bold text-[#153f32]">
                  Informasi Pribadi
                </h3>

                <p className="mt-1 text-sm text-[#6b756f]">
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
          <div className="rounded-2xl border border-[#e5e8e2] bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-5 border-b border-[#e5e8e2] pb-5">
              <h3 className="font-bold text-[#153f32]">
                Informasi Pendaftaran Anggota
              </h3>

              <p className="mt-1 text-sm leading-6 text-[#6b756f]">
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
            <div className="mt-5 rounded-xl border border-[#e5e8e2] bg-[#f7f7f2] p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium text-[#8a938d]">
                    Curriculum Vitae (CV)
                  </p>

                  <p className="mt-2 text-sm font-semibold text-[#26332e]">
                    {application.cv_url
                      ? cvUrl
                        ? "CV berhasil tersedia"
                        : "CV terdaftar, tetapi belum dapat diakses"
                      : "Tidak ada CV yang diunggah"}
                  </p>

                  <p className="mt-1 text-xs text-[#8a938d]">
                    Dokumen CV yang disertakan ketika mendaftar.
                  </p>
                </div>

                {cvUrl && (
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102f26]"
                  >
                    Lihat / Unduh CV
                  </a>
                )}
              </div>
            </div>

            <p className="mt-5 text-xs leading-6 text-[#8a938d]">
              Informasi pendaftaran merupakan data yang disimpan saat
              pengajuan keanggotaan. Untuk perubahan data pribadi,
              gunakan tombol Edit Profil.
            </p>
          </div>

          {/* SECURITY CARD */}
          <div className="rounded-2xl border border-[#e5e8e2] bg-white p-6 shadow-sm sm:p-8">
            <h3 className="font-bold text-[#153f32]">
              Keamanan Akun
            </h3>

            <p className="mt-2 text-sm leading-7 text-[#6b756f]">
              Informasi akun anggota dilindungi melalui sistem autentikasi
              Yayasan Cakrawala Garda Indonesia.
            </p>

            <Link
              href="/anggota/profil/edit"
              className="mt-5 inline-flex rounded-lg border border-[#153f32] px-5 py-3 text-sm font-semibold text-[#153f32] transition hover:bg-[#153f32] hover:text-white"
            >
              Kelola Informasi Profil
            </Link>
          </div>

          {/* MOBILE LOGOUT */}
          <div className="pb-6 lg:hidden">
            <form action="/anggota/logout" method="POST">
              <button
                type="submit"
                className="w-full rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                ↪ Keluar dari Akun
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
