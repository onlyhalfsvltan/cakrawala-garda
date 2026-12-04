
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Halaman dashboard membutuhkan autentikasi dan data dinamis.
export const instant = false;

const menuItems = [
  { label: "Dashboard", href: "/anggota/dashboard", icon: "⌂" },
  { label: "Profil Saya", href: "/anggota/profil", icon: "♙" },
  { label: "Program Yayasan", href: "/program", icon: "▤" },
  { label: "Agenda Yayasan", href: "/agenda", icon: "▣" },
];

export default async function AnggotaDashboardPage() {
  // Menjalankan halaman pada saat request pengguna.
  await connection();

  const supabase = await createClient();

  // 1. Pastikan pengguna sudah login
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/anggota/login");
  }

  // 2. Ambil data pengajuan keanggotaan
  const { data: application, error: applicationError } = await supabase
    .from("membership_applications")
    .select("status, full_name, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (applicationError || !application) {
    await supabase.auth.signOut();
    redirect("/anggota/login");
  }

  // 3. Pastikan keanggotaan sudah disetujui
  if (application.status !== "approved") {
    await supabase.auth.signOut();
    redirect("/anggota/login");
  }

  // 4. Ambil profil anggota
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, phone, avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Gagal mengambil profil anggota:", profileError);
  }

  const memberName =
    profile?.full_name || application.full_name || "Anggota";

  const initial = memberName.trim().charAt(0).toUpperCase() || "A";

  return (
    <main className="min-h-screen bg-[#F7F7F2] lg:flex">
      {/* SIDEBAR */}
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
            const isActive = item.href === "/anggota/dashboard";

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#D8B76A] text-[#153F32]"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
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
              className="w-full rounded-xl px-4 py-3 text-left text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white"
            >
              ↪ Keluar dari Akun
            </button>
          </form>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="min-w-0 flex-1">
        {/* TOPBAR */}
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs text-[#8A938E]">Portal Anggota</p>
            <h2 className="mt-1 text-lg font-bold text-[#26332E]">
              Dashboard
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
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-7 px-5 py-8 sm:px-8">
          {/* WELCOME */}
          <section className="relative overflow-hidden rounded-2xl bg-[#153F32] p-7 text-white sm:p-10">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10" />

            <div className="relative z-10 max-w-2xl">
              <p className="text-sm font-medium text-[#D8B76A]">
                PORTAL ANGGOTA
              </p>

              <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
                Halo, {memberName}!
              </h1>

              <p className="mt-3 text-sm leading-7 text-white/75">
                Selamat datang di Portal Anggota Yayasan Cakrawala Garda
                Indonesia. Di sini Anda dapat mengakses informasi profil,
                program, dan kegiatan yayasan.
              </p>

              <Link
                href="/anggota/profil"
                className="mt-6 inline-flex rounded-xl bg-[#D8B76A] px-5 py-3 text-sm font-semibold text-[#153F32] transition hover:bg-[#c9a653]"
              >
                Lihat Profil Saya
              </Link>
            </div>
          </section>

          {/* MEMBERSHIP STATUS */}
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm text-[#6B756F]">
                  Status Keanggotaan
                </p>

                <h3 className="mt-2 text-xl font-bold text-[#26332E]">
                  Anggota Aktif
                </h3>

                <p className="mt-1 text-sm text-[#8A938E]">
                  Pendaftaran Anda telah disetujui administrator.
                </p>
              </div>

              <span className="w-fit rounded-full bg-green-50 px-4 py-2 text-xs font-semibold text-green-700">
                ✓ Approved
              </span>
            </div>
          </section>

          {/* QUICK ACCESS */}
          <section>
            <div className="mb-5">
              <h3 className="text-lg font-bold text-[#26332E]">
                Akses Cepat
              </h3>

              <p className="mt-1 text-sm text-[#8A938E]">
                Akses berbagai informasi yayasan melalui menu berikut.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[
                {
                  title: "Profil Saya",
                  description: "Lihat dan perbarui informasi pribadi Anda.",
                  href: "/anggota/profil",
                  icon: "♙",
                },
                {
                  title: "Program Yayasan",
                  description: "Kenali program dan fokus kegiatan yayasan.",
                  href: "/program",
                  icon: "▤",
                },
                {
                  title: "Agenda Yayasan",
                  description: "Lihat berbagai agenda dan kegiatan yang akan dilaksanakan.",
                  href: "/agenda",
                  icon: "▣",
                },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#153F32]/10 text-2xl text-[#153F32]">
                    {item.icon}
                  </div>

                  <h4 className="mt-5 font-bold text-[#26332E] transition group-hover:text-[#153F32]">
                    {item.title}
                  </h4>

                  <p className="mt-2 text-sm leading-6 text-[#8A938E]">
                    {item.description}
                  </p>

                  <p className="mt-5 text-sm font-semibold text-[#153F32]">
                    Lihat Selengkapnya →
                  </p>
                </Link>
              ))}
            </div>
          </section>

          {/* INFORMATION */}
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#26332E]">
              Informasi dan Aktivitas
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#8A938E]">
              Informasi kegiatan dan aktivitas keanggotaan akan ditampilkan
              di bagian ini.
            </p>

            <div className="mt-5 rounded-xl bg-[#F7F7F2] p-5">
              <p className="text-sm font-semibold text-[#26332E]">
                Selamat bergabung!
              </p>

              <p className="mt-1 text-sm leading-6 text-[#6B756F]">
                Terima kasih telah menjadi bagian dari Yayasan Cakrawala
                Garda Indonesia.
              </p>
            </div>
          </section>

          {/* MOBILE LOGOUT */}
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