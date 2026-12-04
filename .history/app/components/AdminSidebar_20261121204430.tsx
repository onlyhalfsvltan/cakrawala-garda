import Link from "next/link";
import AdminSidebar from "../../components/AdminSidebar";

export default function AdminDashboardPage() {
  return (
    <main className="flex min-h-screen flex-1 bg-[#f4f6f3]">
      <AdminSidebar />

      <section className="min-w-0 flex-1">
        {/* TOPBAR */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5e8e2] bg-white px-5 py-5 pl-16 sm:px-8 sm:pl-20 lg:pl-8">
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

        {/* KONTEN DASHBOARD */}
        {/* Pertahankan seluruh konten dashboard lama di sini */}
      </section>
    </main>
  );
}