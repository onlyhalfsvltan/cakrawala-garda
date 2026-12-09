
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import NotificationBell from "./NotificationBell";
import AgendaRegistrations from "./AgendaRegistrations";

export const instant = false;

const menuItems = [
  { label: "Dashboard", href: "/anggota/dashboard", icon: "⌂" },
  { label: "Profil Saya", href: "/anggota/profil", icon: "♙" },
  { label: "Program Yayasan", href: "/program", icon: "▤" },
  { label: "Agenda Yayasan", href: "/agenda", icon: "▣" },
];

const quickAccess = [
  {
    title: "Profil Saya",
    description:
      "Lihat dan perbarui informasi pribadi serta foto profil Anda.",
    href: "/anggota/profil",
    icon: "♙",
    label: "Kelola Profil",
  },
  {
    title: "Program Yayasan",
    description:
      "Kenali program sosial dan berbagai fokus kegiatan yayasan.",
    href: "/program",
    icon: "▤",
    label: "Jelajahi Program",
  },
  {
    title: "Agenda Yayasan",
    description:
      "Temukan agenda, kegiatan, dan kesempatan untuk berpartisipasi.",
    href: "/agenda",
    icon: "▣",
    label: "Lihat Agenda",
  },
];

export default async function AnggotaDashboardPage() {
  await connection();

  const supabase = await createClient();

  // 1. Pastikan pengguna sudah login.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/anggota/login");
  }

  // 2. Ambil data pendaftaran keanggotaan.
  // approved_at digunakan untuk mencatat tanggal persetujuan administrator.
  const { data: application, error: applicationError } = await supabase
    .from("membership_applications")
    .select("status, full_name, created_at, approved_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (applicationError || !application) {
    console.error(
      "Gagal mengambil data keanggotaan:",
      applicationError
    );

    await supabase.auth.signOut();
    redirect("/anggota/login");
  }

  // 3. Pastikan keanggotaan sudah disetujui.
  if (application.status !== "approved") {
    await supabase.auth.signOut();
    redirect("/anggota/login");
  }

  // 4. Ambil riwayat pendaftaran agenda anggota.
  const {
    data: agendaRegistrations,
    error: agendaRegistrationError,
  } = await supabase
    .from("agenda_registrations")
    .select("id, agenda_id, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (agendaRegistrationError) {
    console.error(
      "Gagal mengambil riwayat agenda:",
      agendaRegistrationError
    );
  }

  const registrationRows = agendaRegistrations || [];

  // 5. Ambil detail agenda berdasarkan agenda_id.
  const agendaIds = [
    ...new Set(registrationRows.map((item) => item.agenda_id)),
  ];

  const { data: agendaDetails, error: agendaDetailsError } =
    agendaIds.length > 0
      ? await supabase
          .from("agendas")
          .select("id, title, event_date, start_time, location")
          .in("id", agendaIds)
      : { data: [], error: null };

  if (agendaDetailsError) {
    console.error(
      "Gagal mengambil detail agenda:",
      agendaDetailsError
    );
  }

  const agendaMap = new Map(
    (agendaDetails || []).map((agenda) => [agenda.id, agenda])
  );

  const registrationsWithAgenda = registrationRows.map(
    (registration) => ({
      ...registration,
      agenda: agendaMap.get(registration.agenda_id) || null,
    })
  );

  // Total agenda aktif tidak menghitung pendaftaran yang dibatalkan.
  const totalAgenda = registrationRows.filter(
    (registration) => registration.status !== "cancelled"
  ).length;

  // 6. Ambil profil anggota beserta waktu terakhir login.
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, phone, avatar_url, last_seen_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error(
      "Gagal mengambil profil anggota:",
      profileError
    );
  }

  const memberName =
    profile?.full_name || application.full_name || "Anggota";

  const firstName = memberName.trim().split(/\s+/)[0] || "Anggota";

  const initial = memberName.trim().charAt(0).toUpperCase() || "A";

  // 7. Tentukan pesan sambutan berdasarkan persetujuan dan aktivitas login.
  const now = new Date();

  const lastSeenAt = profile?.last_seen_at
    ? new Date(profile.last_seen_at)
    : null;

  const approvedAt = application.approved_at
    ? new Date(application.approved_at)
    : null;

  const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;

  // Anggota baru disetujui jika belum memiliki riwayat aktivitas
  // setelah tanggal persetujuan administrator.
  const isNewlyApproved =
    !lastSeenAt ||
    (!!approvedAt && lastSeenAt.getTime() <= approvedAt.getTime());

  // Anggota lama yang kembali setelah tidak login minimal 30 hari.
  const isReturningAfter30Days =
    !!lastSeenAt &&
    now.getTime() - lastSeenAt.getTime() >= thirtyDaysInMs;

  const welcomeMessage =
    isReturningAfter30Days && !isNewlyApproved
      ? "Senang melihat Anda kembali."
      : "Senang berjumpa dengan Anda.";

  // Perbarui waktu terakhir akses setelah pengecekan selesai.
  const { error: updateLastSeenError } = await supabase
    .from("profiles")
    .update({ last_seen_at: now.toISOString() })
    .eq("id", user.id);

  if (updateLastSeenError) {
    console.error(
      "Gagal memperbarui aktivitas anggota:",
      updateLastSeenError
    );
  }

  // 8. Format tanggal pendaftaran.
  const membershipDate = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(application.created_at));

  // 9. Format tanggal persetujuan administrator.
  // Menggunakan approved_at, bukan reviewed_at.
  const approvalDate = application.approved_at
    ? new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(application.approved_at))
    : null;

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
            const isActive = item.href === "/anggota/dashboard";

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#D8B76A] text-[#153F32] shadow-sm"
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
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#D8B76A] text-sm font-bold text-white">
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
                {memberName}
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
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#e8eae5] bg-white/95 px-4 py-4 backdrop-blur sm:px-8">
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

              {/* MOBILE SIDEBAR */}
              <div className="absolute left-0 top-[calc(100%+14px)] z-50 flex max-h-[calc(100dvh-90px)] w-[270px] flex-col overflow-y-auto rounded-2xl bg-[#153F32] text-white shadow-2xl">
                {/* HEADER */}
                <div className="border-b border-white/10 px-6 py-7">
                  <p className="text-xs font-semibold tracking-[0.25em] text-[#D8B76A]">
                    YAYASAN
                  </p>

                  <h2 className="mt-2 text-lg font-bold leading-snug">
                    CAKRAWALA GARDA INDONESIA
                  </h2>

                  <p className="mt-2 text-xs text-white/60">
                    Member Portal
                  </p>
                </div>

                {/* MENU LABEL */}
                <div className="px-6 pb-2 pt-6">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
                    Menu Utama
                  </p>
                </div>

                {/* NAVIGATION */}
                <nav className="flex flex-col gap-2 px-4 pb-5">
                  {menuItems.map((item) => {
                    const isActive =
                      item.href === "/anggota/dashboard";

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                          isActive
                            ? "bg-[#D8B76A] text-[#153F32] shadow-sm"
                            : "text-white/70 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span className="text-lg">{item.icon}</span>
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>

                {/* MEMBER PROFILE */}
                <div className="mt-auto border-t border-white/10 p-5">
                  <div className="mb-4 flex items-center gap-3 rounded-xl bg-white/5 p-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#D8B76A] text-sm font-bold text-white">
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
                        {memberName}
                      </p>
                      <p className="mt-1 text-[10px] text-white/50">
                        Anggota Aktif
                      </p>
                    </div>
                  </div>

                  {/* LOGOUT */}
                  <form action="/anggota/logout" method="POST">
                    <button
                      type="submit"
                      className="w-full rounded-xl px-4 py-3 text-left text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
                    >
                      ↪ Keluar dari Akun
                    </button>
                  </form>
                </div>
              </div>
            </details>

            <div className="min-w-0">
              <p className="truncate text-xs text-[#8A938E]">
                Yayasan Cakrawala Garda Indonesia
              </p>

              <h2 className="mt-1 text-lg font-bold text-[#26332E]">
                Dashboard Anggota
              </h2>
            </div>
          </div>

          {/* NOTIFIKASI DAN MEMBER PROFILE */}
          <div className="flex shrink-0 items-center gap-3">
            <NotificationBell />

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-[#26332E]">
                {memberName}
              </p>

              <p className="mt-1 text-xs text-[#6B756F]">
                Anggota Aktif
              </p>
            </div>

            {/* INISIAL HEADER BERWARNA PUTIH */}
            <Link
              href="/anggota/profil"
              aria-label="Buka profil saya"
              className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-[#D8B76A] bg-[#153F32] text-lg font-bold text-white transition hover:scale-105"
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

        <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8">
          {/* PAGE INTRO */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B18D42]">
              MEMBER AREA
            </p>

            <h1 className="mt-2 text-2xl font-bold text-[#153F32] sm:text-3xl">
              Selamat Datang, {firstName}!
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-7 text-[#7A847E]">
              {welcomeMessage} Mari bersama mengambil bagian dalam
              gerakan kebaikan dan kontribusi sosial bersama
              Yayasan Cakrawala Garda Indonesia.
            </p>
          </div>

          {/* WELCOME BANNER */}
          <section className="relative isolate overflow-hidden rounded-3xl bg-[#153F32] p-7 text-white shadow-sm sm:p-10">
            <div className="absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full border border-white/10" />
            <div className="absolute -right-8 -top-16 -z-10 h-64 w-64 rounded-full border border-white/10" />
            <div className="absolute -bottom-28 right-1/4 -z-10 h-64 w-64 rounded-full bg-[#D8B76A]/10 blur-3xl" />

            <div className="relative max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D8B76A]/30 bg-[#D8B76A]/10 px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-[#D8B76A]" />
                <span className="text-[10px] font-semibold tracking-[0.18em] text-[#E8D19B]">
                  PORTAL RESMI ANGGOTA
                </span>
              </div>

              <h2 className="mt-6 text-2xl font-bold leading-tight sm:text-4xl">
                <span className="text-red-500">
                  Bersama Membangun
                </span>
                <span className="block text-white">
                  Indonesia Lebih Bercahaya.
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-white/70">
                Setiap kontribusi memiliki arti. Melalui portal ini,
                Anda dapat mengikuti program, melihat agenda, dan
                memperbarui informasi keanggotaan.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/anggota/profil"
                  className="inline-flex items-center justify-center rounded-xl bg-[#D8B76A] px-5 py-3 text-sm font-bold text-[#153F32] transition hover:bg-[#E5C77F]"
                >
                  Lihat Profil Saya
                  <span className="ml-2">→</span>
                </Link>

                <Link
                  href="/agenda"
                  className="inline-flex items-center justify-center rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold !text-white transition hover:bg-white/10"
                >
                  Jelajahi Agenda
                </Link>
              </div>
            </div>
          </section>

          {/* MEMBERSHIP OVERVIEW */}
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {/* STATUS KEANGGOTAAN */}
            <div className="rounded-2xl border border-[#E8EAE5] bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8A938E]">
                    Status Keanggotaan
                  </p>

                  <h3 className="mt-3 text-2xl font-bold text-[#153F32]">
                    Anggota Aktif
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#7A847E]">
                    {approvalDate
                      ? `Pendaftaran Anda telah disetujui administrator sejak ${approvalDate}.`
                      : "Pendaftaran Anda telah disetujui administrator. Tanggal persetujuan belum tercatat."}
                  </p>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF4EC] text-xl text-[#28764B]">
                  ✓
                </div>
              </div>

              <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#EAF4EC] px-3 py-2 text-xs font-semibold text-[#28764B]">
                <span className="h-2 w-2 rounded-full bg-[#28764B]" />
                Terverifikasi
              </div>
            </div>

            {/* TANGGAL BERGABUNG */}
            <div className="rounded-2xl border border-[#E8EAE5] bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8A938E]">
                    Bergabung Sejak
                  </p>

                  <h3 className="mt-3 text-2xl font-bold text-[#153F32]">
                    {membershipDate}
                  </h3>

                  <p className="mt-2 text-sm text-[#7A847E]">
                    Tanggal pendaftaran keanggotaan Anda.
                  </p>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F8F1DF] text-xl text-[#B18D42]">
                  ◷
                </div>
              </div>

              <Link
                href="/anggota/profil"
                className="mt-5 inline-flex items-center text-xs font-semibold text-[#153F32] transition hover:text-[#B18D42]"
              >
                Lihat informasi anggota
                <span className="ml-2">→</span>
              </Link>
            </div>

            {/* TOTAL AGENDA */}
            <div className="rounded-2xl border border-[#E8EAE5] bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8A938E]">
                    Total Agenda Aktif
                  </p>

                  <h3 className="mt-3 text-3xl font-bold text-[#153F32]">
                    {totalAgenda}
                  </h3>

                  <p className="mt-2 text-sm text-[#7A847E]">
                    Tidak termasuk pendaftaran yang dibatalkan.
                  </p>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF0ED] text-xl text-[#153F32]">
                  ▣
                </div>
              </div>

              <Link
                href="/agenda"
                className="mt-5 inline-flex items-center rounded-lg bg-[#153F32] px-4 py-2 text-xs font-semibold !text-white transition hover:bg-[#102F26]"
              >
                Jelajahi agenda lainnya
                <span className="ml-2">→</span>
              </Link>
            </div>
          </section>

          {/* PENDAFTARAN AGENDA ANGGOTA */}
          <AgendaRegistrations
            registrations={registrationsWithAgenda}
          />

          {/* QUICK ACCESS */}
          <section>
            <div className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B18D42]">
                NAVIGASI
              </p>

              <h3 className="mt-2 text-xl font-bold text-[#26332E]">
                Akses Cepat
              </h3>

              <p className="mt-1 text-sm text-[#8A938E]">
                Temukan informasi dan layanan keanggotaan melalui menu berikut.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {quickAccess.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col rounded-2xl border border-[#E8EAE5] bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#D8B76A]/70 hover:shadow-lg"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#153F32]/10 text-2xl text-[#153F32] transition group-hover:bg-[#153F32] group-hover:text-white">
                    {item.icon}
                  </div>

                  <h4 className="mt-5 font-bold text-[#26332E] transition group-hover:text-[#153F32]">
                    {item.title}
                  </h4>

                  <p className="mt-2 flex-1 text-sm leading-6 text-[#8A938E]">
                    {item.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-[#EEF0EB] pt-4">
                    <span className="text-xs font-semibold text-[#153F32]">
                      {item.label}
                    </span>

                    <span className="text-lg text-[#B18D42] transition group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* MEMBER INFORMATION */}
          <section className="overflow-hidden rounded-2xl border border-[#E8EAE5] bg-white shadow-sm">
            <div className="border-b border-[#EEF0EB] px-6 py-5 sm:px-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B18D42]">
                INFORMASI ANGGOTA
              </p>

              <h3 className="mt-2 text-lg font-bold text-[#26332E]">
                Terima Kasih Telah Bergabung
              </h3>
            </div>

            <div className="p-6 sm:p-7">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#153F32] text-2xl text-[#D8B76A]">
                  ✦
                </div>

                <div>
                  <p className="font-semibold text-[#26332E]">
                    Setiap langkah kecil membawa perubahan besar.
                  </p>

                  <p className="mt-2 text-sm leading-7 text-[#7A847E]">
                    Terima kasih telah menjadi bagian dari Yayasan
                    Cakrawala Garda Indonesia. Mari terus membangun
                    kepedulian, memperluas manfaat, dan menghadirkan
                    perubahan positif bagi masyarakat.
                  </p>
                </div>
              </div>
            </div>
          </section>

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
