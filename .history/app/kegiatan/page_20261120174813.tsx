
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kegiatan",
  description:
    "Dokumentasi kegiatan dan aksi nyata Yayasan Cakrawala Garda Indonesia.",
};

const activities = [
  {
    number: "01",
    category: "Sosial dan Kemasyarakatan",
    title: "Kegiatan Sosial",
    description:
      "Dokumentasi kegiatan kepedulian sosial dan kontribusi yayasan bagi masyarakat.",
    icon: "🤝",
  },
  {
    number: "02",
    category: "Relawan dan Tanggap Bencana",
    title: "Aksi Kemanusiaan",
    description:
      "Dokumentasi aksi relawan, kegiatan kemanusiaan, dan kepedulian terhadap masyarakat terdampak.",
    icon: "❤️",
  },
  {
    number: "03",
    category: "Pendidikan dan Pelatihan Kerja",
    title: "Pendidikan dan Pelatihan",
    description:
      "Dokumentasi kegiatan pembelajaran, pelatihan keterampilan, dan pengembangan sumber daya manusia.",
    icon: "📚",
  },
  {
    number: "04",
    category: "Pemberdayaan dan Pendampingan UMKM",
    title: "Pemberdayaan UMKM",
    description:
      "Dokumentasi pembinaan, pendampingan, dan pengembangan usaha masyarakat.",
    icon: "🌱",
  },
];

export default function KegiatanPage() {
  return (
    <main className="flex-1">

      {/* HERO */}
      <section className="bg-[#153f32] py-24 text-white">
        <div className="container">
          <p className="mb-5 text-sm font-bold uppercase tracking-[3px] text-[#d8b76a]">
            Dokumentasi dan Aktivitas
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Setiap Langkah,
            <span className="block text-[#d8b76a]">
              Menghadirkan Manfaat
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
            Mengenal lebih dekat berbagai kegiatan dan aksi
            nyata Yayasan Cakrawala Garda Indonesia dalam
            membangun kepedulian serta pemberdayaan masyarakat.
          </p>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="bg-white py-16">
        <div className="container">
          <p className="text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
            Jejak Pengabdian
          </p>

          <h2 className="mt-4 text-3xl font-bold text-[#153f32] sm:text-4xl">
            Dokumentasi Kegiatan Yayasan
          </h2>

          <p className="mt-5 max-w-2xl leading-8 text-[#6b756f]">
            Setiap kegiatan merupakan bagian dari komitmen
            kami untuk memberikan kontribusi positif bagi
            masyarakat. Berikut bidang kegiatan yang menjadi
            bagian dari pengabdian yayasan.
          </p>
        </div>
      </section>

      {/* ACTIVITY CATEGORIES */}
      <section className="bg-[#f7f7f2] py-20">
        <div className="container">

          <div className="grid gap-7 sm:grid-cols-2">

            {activities.map((activity) => (
              <article
                key={activity.number}
                className="group overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* IMAGE PLACEHOLDER */}
                <div className="relative flex h-56 items-center justify-center overflow-hidden bg-[#153f32]">
                  <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border-[25px] border-white/10" />

                  <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full border-[25px] border-[#d8b76a]/20" />

                  <div className="relative text-center">
                    <span className="text-5xl">
                      {activity.icon}
                    </span>

                    <p className="mt-4 text-xs font-bold uppercase tracking-[3px] text-white/70">
                      Dokumentasi Kegiatan
                    </p>
                  </div>
                </div>

                {/* CONTENT */}
                <div className="p-7 sm:p-8">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#b18b3e]">
                      {activity.category}
                    </span>

                    <span className="text-sm font-bold text-[#d8b76a]">
                      {activity.number}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-[#153f32]">
                    {activity.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-[#6b756f]">
                    {activity.description}
                  </p>
                </div>
              </article>
            ))}

          </div>
        </div>
      </section>

    </main>
  );
}
