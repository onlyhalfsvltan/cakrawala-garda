import Link from "next/link";
import AdminSidebar from "@/app/components/AdminSidebar";

const menuItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "▦" },
  { label: "Kelola Program", href: "/admin/program", icon: "◇" },
  { label: "Kelola Kegiatan", href: "/admin/kegiatan", icon: "▣" },
  { label: "Kelola Berita", href: "/admin/berita", icon: "▤" },
  { label: "Kelola Galeri", href: "/admin/galeri", icon: "▧" },
  { label: "Data Anggota", href: "/admin/anggota", icon: "♙" },
  { label: "Data Donasi", href: "/admin/donasi", icon: "♡" },
];

const statistics = [
  {
    label: "Total Anggota",
    value: "0",
    description: "Anggota terdaftar",
    icon: "♙",
  },
  {
    label: "Total Donasi",
    value: "Rp0",
    description: "Donasi terverifikasi",
    icon: "♡",
  },
  {
    label: "Total Berita",
    value: "0",
    description: "Artikel dipublikasikan",
    icon: "▤",
  },
  {
    label: "Total Kegiatan",
    value: "0",
    description: "Kegiatan yayasan",
    icon: "▣",
  },
];

export default function AdminDashboardPage() {
  return (
    <main className="flex flex-1 bg-[#f4f6f3]">
      {/* SIDEBAR */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#153f32] text-white lg:flex">
        <div className="border-b border-white/10 px-7 py-8">
          <p className="text-sm font-bold tracking-wide">
            CAKRAWALA GARDA
          </p>
          <p className="mt-1 text-xs text-white/50">
            Administrator Panel
          </p>
        </div>

        <nav className="flex-1 space-y-2 px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-white/40">
            Menu Utama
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
            href="/admin/login"
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <span>↪</span>
            Keluar dari Admin
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="min-w-0 flex-1">
        {/* TOPBAR */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e8e2] bg-white px-5 py-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8b968e]">
              Administrator
            </p>
            <h1 className="mt-1 text-xl font-bold text-[#153f32] sm:text-2xl">
              Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#153f32] font-bold text-[#d8b76a]">
              A
            </div>
            <div>
              <p className="text-sm font-bold text-[#153f32]">
                Administrator
              </p>
              <p className="text-xs text-[#8b968e]">
                Admin Yayasan
              </p>
            </div>
          </div>
        </header>

        {/* DASHBOARD BODY */}
        <div className="p-5 sm:p-8">
          {/* WELCOME */}
          <div className="relative overflow-hidden rounded-2xl bg-[#153f32] p-7 text-white sm:p-9">
            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[30px] border-white/10" />
            <div className="absolute -bottom-24 right-40 h-48 w-48 rounded-full border-[25px] border-[#d8b76a]/20" />

            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[3px] text-[#d8b76a]">
                Panel Pengelolaan Yayasan
              </p>

              <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
                Selamat Datang, Admin!
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-white/70">
                Kelola informasi, program, kegiatan, anggota,
                dan donasi Yayasan Cakrawala Garda Indonesia
                melalui satu dashboard.
              </p>

              <Link
                href="/"
                className="mt-6 inline-block rounded-lg bg-[#d8b76a] px-5 py-3 text-sm font-bold text-[#153f32] transition hover:bg-[#c7a653]"
              >
                Lihat Website
              </Link>
            </div>
          </div>

          {/* STATISTICS */}
          <div className="mt-9">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#153f32]">
                Ringkasan Data
              </h2>
              <p className="mt-1 text-sm text-[#8b968e]">
                Gambaran umum aktivitas yayasan.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {statistics.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#e5e8e2] bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-[#6b756f]">
                      {item.label}
                    </p>

                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf1eb] text-xl text-[#153f32]">
                      {item.icon}
                    </span>
                  </div>

                  <p className="mt-5 text-3xl font-bold text-[#153f32]">
                    {item.value}
                  </p>

                  <p className="mt-2 text-xs text-[#8b968e]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* QUICK ACCESS */}
          <div className="mt-10">
            <h2 className="text-lg font-bold text-[#153f32]">
              Akses Cepat
            </h2>

            <p className="mt-1 text-sm text-[#8b968e]">
              Pilih bagian website yang ingin Anda kelola.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[
                {
                  title: "Kelola Berita",
                  description: "Tambah dan perbarui artikel berita yayasan.",
                  href: "/admin/berita",
                  icon: "▤",
                },
                {
                  title: "Kelola Kegiatan",
                  description: "Atur dokumentasi kegiatan yayasan.",
                  href: "/admin/kegiatan",
                  icon: "▣",
                },
                {
                  title: "Kelola Galeri",
                  description: "Unggah dan atur foto dokumentasi.",
                  href: "/admin/galeri",
                  icon: "▧",
                },
                {
                  title: "Data Anggota",
                  description: "Periksa dan setujui pendaftaran anggota.",
                  href: "/admin/anggota",
                  icon: "♙",
                },
                {
                  title: "Data Donasi",
                  description: "Pantau dan verifikasi transaksi donasi.",
                  href: "/admin/donasi",
                  icon: "♡",
                },
                {
                  title: "Kelola Program",
                  description: "Perbarui informasi program yayasan.",
                  href: "/admin/program",
                  icon: "◇",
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
                    Kelola Sekarang →
                  </p>
                </Link>
              ))}
            </div>
          </div>

          {/* EMPTY ACTIVITY */}
          <div className="mt-10 rounded-xl border border-[#e5e8e2] bg-white p-7">
            <h2 className="text-lg font-bold text-[#153f32]">
              Aktivitas Terbaru
            </h2>

            <div className="mt-6 rounded-lg bg-[#f7f7f2] px-5 py-10 text-center">
              <p className="text-3xl">▤</p>
              <p className="mt-3 text-sm font-semibold text-[#153f32]">
                Belum Ada Aktivitas
              </p>
              <p className="mt-2 text-xs text-[#8b968e]">
                Riwayat aktivitas admin akan ditampilkan di sini
                setelah sistem terintegrasi.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
