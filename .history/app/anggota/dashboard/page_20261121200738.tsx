
import Link from "next/link";

const menuItems = [
  { label: "Dashboard", href: "/anggota/dashboard", icon: "▦" },
  { label: "Profil Saya", href: "/anggota/profil", icon: "♙" },
  { label: "Program Yayasan", href: "/program", icon: "◇" },
  { label: "Kegiatan Yayasan", href: "/kegiatan", icon: "▣" },
];

const activities = [
  {
    title: "Pendaftaran Anggota",
    description: "Akun anggota telah berhasil terdaftar.",
    date: "Menunggu integrasi sistem",
  },
  {
    title: "Informasi Kegiatan",
    description: "Informasi kegiatan yayasan akan ditampilkan di sini.",
    date: "Belum tersedia",
  },
];

export default function AnggotaDashboardPage() {
  return (
    <main className="flex flex-1 bg-[#f4f6f3]">
      {/* SIDEBAR */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#153f32] text-white lg:flex">
        <div className="border-b border-white/10 px-7 py-8">
          <p className="text-sm font-bold tracking-wide">
            CAKRAWALA GARDA
          </p>
          <p className="mt-1 text-xs text-white/50">
            Member Portal
          </p>
        </div>

        <nav className="flex-1 space-y-2 px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-white/40">
            Menu Anggota
          </p>

          {menuItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                item.label === "Dashboard"
                  ? "bg-[#d8b76a] font-bold text-[#153f32]"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-white/10 p-5">
          <Link
            href="/anggota/login"
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <span>↪</span>
            Keluar
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="min-w-0 flex-1">
        {/* TOPBAR */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e8e2] bg-white px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8b968e]">
              Portal Anggota
            </p>
            <h1 className="mt-1 text-xl font-bold text-[#153f32] sm:text-2xl">
              Dashboard Saya
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#153f32] font-bold text-[#d8b76a]">
              A
            </div>
            <div>
              <p className="text-sm font-bold text-[#153f32]">
                Anggota
              </p>
              <p className="text-xs text-[#8b968e]">
                Portal Anggota
              </p>
            </div>
          </div>
        </header>

        {/* BODY */}
        <div className="p-5 sm:p-8">
          {/* WELCOME */}
          <div className="relative overflow-hidden rounded-2xl bg-[#153f32] p-7 text-white sm:p-9">
            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[30px] border-white/10" />

            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[3px] text-[#d8b76a]">
                Selamat Datang
              </p>

              <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
                Halo, Anggota!
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-white/70">
                Selamat datang di portal anggota Yayasan
                Cakrawala Garda Indonesia. Temukan informasi
                dan perkembangan kegiatan yayasan melalui
                halaman ini.
              </p>

              <Link
                href="/anggota/profil"
                className="mt-6 inline-block rounded-lg bg-[#d8b76a] px-5 py-3 text-sm font-bold text-[#153f32] transition hover:bg-[#c7a653]"
              >
                Lihat Profil Saya
              </Link>
            </div>
          </div>

          {/* MEMBERSHIP STATUS */}
          <div className="mt-8 rounded-xl border border-[#e5e8e2] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#6b756f]">
                  Status Keanggotaan
                </p>

                <h3 className="mt-2 text-xl font-bold text-[#153f32]">
                  Menunggu Integrasi
                </h3>

                <p className="mt-2 text-xs leading-6 text-[#8b968e]">
                  Status aktual akan ditampilkan berdasarkan
                  persetujuan administrator.
                </p>
              </div>

              <span className="rounded-full bg-[#f7f1df] px-4 py-2 text-xs font-bold text-[#a47b2d]">
                Belum Terhubung
              </span>
            </div>
          </div>

          {/* QUICK ACCESS */}
          <div className="mt-9">
            <h2 className="text-lg font-bold text-[#153f32]">
              Akses Cepat
            </h2>

            <p className="mt-1 text-sm text-[#8b968e]">
              Jelajahi informasi yayasan.
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[
                {
                  title: "Profil Saya",
                  description: "Lihat dan perbarui informasi pribadi.",
                  href: "/anggota/profil",
                  icon: "♙",
                },
                {
                  title: "Program Yayasan",
                  description: "Kenali empat pilar program yayasan.",
                  href: "/program",
                  icon: "◇",
                },
                {
                  title: "Kegiatan Yayasan",
                  description: "Lihat dokumentasi kegiatan terbaru.",
                  href: "/kegiatan",
                  icon: "▣",
                },
              ].map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group rounded-xl border border-[#e5e8e2] bg-white p-6 transition hover:-translate-y-1 hover:border-[#d8b76a] hover:shadow-lg"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#edf1eb] text-xl text-[#153f32] transition group-hover:bg-[#153f32] group-hover:text-[#d8b76a]">
                    {item.icon}
                  </div>

                  <h3 className="mt-5 font-bold text-[#153f32]">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[#8b968e]">
                    {item.description}
                  </p>

                  <p className="mt-5 text-xs font-bold text-[#b18b3e]">
                    Lihat Selengkapnya →
                  </p>
                </Link>
              ))}
            </div>
          </div>

          {/* RECENT ACTIVITIES */}
          <div className="mt-10 rounded-xl border border-[#e5e8e2] bg-white p-7">
            <h2 className="text-lg font-bold text-[#153f32]">
              Informasi dan Aktivitas
            </h2>

            <div className="mt-6 space-y-5">
              {activities.map((activity) => (
                <div
                  key={activity.title}
                  className="flex gap-4 border-b border-[#e5e8e2] pb-5 last:border-0 last:pb-0"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#edf1eb] text-[#153f32]">
                    ▤
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-[#153f32]">
                      {activity.title}
                    </h3>

                    <p className="mt-1 text-sm text-[#6b756f]">
                      {activity.description}
                    </p>

                    <p className="mt-2 text-xs text-[#a0a9a2]">
                      {activity.date}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
