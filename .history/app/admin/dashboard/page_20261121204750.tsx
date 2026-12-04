
import Link from "next/link";
import AdminSidebar from "../../components/AdminSidebar";

const statistics = [
  {
    label: "Total Anggota",
    value: "0",
    detail: "Anggota terdaftar",
    icon: "♙",
    color: "bg-blue-50 text-blue-700",
  },
  {
    label: "Total Donasi",
    value: "Rp0",
    detail: "Donasi terverifikasi",
    icon: "♡",
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    label: "Total Berita",
    value: "0",
    detail: "Artikel dipublikasikan",
    icon: "▤",
    color: "bg-amber-50 text-amber-700",
  },
  {
    label: "Total Kegiatan",
    value: "0",
    detail: "Kegiatan yayasan",
    icon: "▣",
    color: "bg-purple-50 text-purple-700",
  },
];

const quickAccess = [
  {
    title: "Kelola Program",
    description: "Atur informasi dan program yayasan.",
    href: "/admin/program",
    icon: "◇",
  },
  {
    title: "Kelola Kegiatan",
    description: "Tambah kegiatan dan dokumentasi.",
    href: "/admin/kegiatan",
    icon: "▣",
  },
  {
    title: "Kelola Berita",
    description: "Publikasikan berita dan artikel terbaru.",
    href: "/admin/berita",
    icon: "▤",
  },
  {
    title: "Kelola Galeri",
    description: "Atur foto dokumentasi yayasan.",
    href: "/admin/galeri",
    icon: "▧",
  },
  {
    title: "Data Anggota",
    description: "Kelola pendaftaran dan data anggota.",
    href: "/admin/anggota",
    icon: "♙",
  },
  {
    title: "Data Donasi",
    description: "Pantau dan verifikasi donasi masuk.",
    href: "/admin/donasi",
    icon: "♡",
  },
];

export default function AdminDashboardPage() {
  return (
    <main className="flex min-h-screen bg-[#f4f6f3]">
      <AdminSidebar />

      <section className="min-w-0 flex-1">
        {/* HEADER */}
        <header className="flex items-center justify-between border-b border-[#e5e8e2] bg-white px-5 py-5 pl-16 sm:px-8 sm:pl-20 lg:pl-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8b968e]">
              Administrator Panel
            </p>
            <h1 className="mt-1 text-xl font-bold text-[#153f32] sm:text-2xl">
              Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#153f32] font-bold text-[#d8b76a]">
              A
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-[#153f32]">
                Administrator
              </p>
              <p className="text-xs text-[#8b968e]">
                Admin Yayasan
              </p>
            </div>
          </div>
        </header>

        <div className="space-y-8 p-5 sm:p-8">

          {/* WELCOME BANNER */}
          <section className="relative overflow-hidden rounded-2xl bg-[#153f32] p-7 text-white sm:p-9">
            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
            <div className="absolute -bottom-24 right-36 h-48 w-48 rounded-full bg-[#d8b76a]/10" />

            <div className="relative z-10 max-w-2xl">
              <p className="text-sm font-medium text-[#d8b76a]">
                PANEL ADMINISTRATOR
              </p>

              <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
                Selamat Datang di Dashboard!
              </h2>

              <p className="mt-3 text-sm leading-7 text-white/75 sm:text-base">
                Kelola informasi, program, kegiatan, berita, galeri,
                anggota, dan donasi Yayasan Cakrawala Garda Indonesia
                melalui satu halaman.
              </p>

              <Link
                href="/"
                target="_blank"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#d8b76a] px-5 py-3 text-sm font-bold text-[#153f32] transition hover:bg-[#c7a653]"
              >
                Lihat Website
                <span>↗</span>
              </Link>
            </div>
          </section>

          {/* STATISTICS */}
          <section>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#153f32]">
                Ringkasan Website
              </h2>
              <p className="mt-1 text-sm text-[#7b867e]">
                Gambaran umum data pengelolaan yayasan.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statistics.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[#e8ebe6] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-[#7b867e]">
                      {item.label}
                    </p>

                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${item.color}`}
                    >
                      {item.icon}
                    </div>
                  </div>

                  <h3 className="mt-5 text-2xl font-bold text-[#153f32]">
                    {item.value}
                  </h3>

                  <p className="mt-1 text-xs text-[#929b94]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* QUICK ACCESS */}
          <section>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#153f32]">
                Pengelolaan Website
              </h2>
              <p className="mt-1 text-sm text-[#7b867e]">
                Pilih bagian yang ingin Anda kelola.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {quickAccess.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-start gap-4 rounded-xl border border-[#e8ebe6] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#d8b76a] hover:shadow-md"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#edf3ef] text-2xl text-[#153f32] transition group-hover:bg-[#153f32] group-hover:text-[#d8b76a]">
                    {item.icon}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-[#153f32]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#7b867e]">
                      {item.description}
                    </p>
                  </div>

                  <span className="text-lg text-[#aab2ac] transition group-hover:translate-x-1 group-hover:text-[#153f32]">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* RECENT ACTIVITY */}
          <section>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#153f32]">
                Aktivitas Terbaru
              </h2>
              <p className="mt-1 text-sm text-[#7b867e]">
                Informasi aktivitas pada panel administrator.
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#e8ebe6] bg-white shadow-sm">
              <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#edf3ef] text-3xl text-[#153f32]">
                  ▤
                </div>

                <h3 className="mt-4 font-bold text-[#153f32]">
                  Belum Ada Aktivitas
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-[#8b968e]">
                  Aktivitas pengelolaan website akan ditampilkan
                  di bagian ini setelah sistem terhubung dengan database.
                </p>
              </div>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="border-t border-[#e2e7e1] pt-5 text-center text-xs text-[#929b94]">
            © 2026 Yayasan Cakrawala Garda Indonesia. Administrator Panel.
          </footer>

        </div>
      </section>
    </main>
  );
}
