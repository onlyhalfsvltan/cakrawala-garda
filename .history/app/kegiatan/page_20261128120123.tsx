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
      <section className="bg-[#153f32] py-16 text-white sm:py-20 lg:py-24">
        <div className="container">
          <p className="mb-5 text-xs font-bold uppercase tracking-[3px] text-[#d8b76a] sm:text-sm">
            Dokumentasi Kegiatan Program
          </p>

          <h1 className="max-w-3xl text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
            Setiap Langkah,
            <span className="block text-[#d8b76a]">
              Menghadirkan Senyuman
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-7 text-white/75 sm:mt-7 sm:text-base sm:leading-8 lg:text-lg">
            Mengenal lebih dekat berbagai kegiatan dan aksi
            nyata Yayasan Cakrawala Garda Indonesia dalam
            membangun kepedulian serta pemberdayaan masyarakat.
          </p>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="bg-white py-12 sm:py-16">
        <div className="container">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#b18b3e] sm:text-sm">
            Jejak Pengabdian
          </p>

          <h2 className="mt-4 text-2xl font-bold text-[#153f32] sm:text-3xl lg:text-4xl">
            Dokumentasi Kegiatan Yayasan
          </h2>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#6b756f] sm:text-base sm:leading-8">
            Setiap kegiatan merupakan bagian dari komitmen
            kami untuk memberikan kontribusi positif bagi
            masyarakat. Berikut bidang kegiatan yang menjadi
            bagian dari pengabdian yayasan.
          </p>
        </div>
      </section>

      {/* ACTIVITY CATEGORIES */}
      <section className="bg-[#f7f7f2] py-14 sm:py-16 lg:py-20">
        <div className="container">
          <div className="grid gap-7 sm:grid-cols-2 sm:gap-8 lg:gap-10">
            {activities.map((activity) => (
              <article
                key={activity.number}
                className="group overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {/* PHOTO */}
                <div className="relative aspect-[16/10] overflow-hidden bg-[#edf1eb]">
                  <div className="flex h-full flex-col items-center justify-center text-[#8b968e]">
                    <span className="text-5xl">
                      {activity.icon}
                    </span>
                    <span className="mt-3 text-sm font-medium">
                      Foto {activity.title}
                    </span>
                    <span className="mt-1 text-xs text-[#a0aaa2]">
                      Dokumentasi kegiatan
                    </span>
                  </div>

                  <div className="absolute left-4 top-4 rounded-full bg-[#153f32] px-4 py-2 text-xs font-bold text-white">
                    {activity.number}
                  </div>
                </div>

                {/* CONTENT */}
                <div className="p-6 sm:p-7">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#b18b3e]">
                    {activity.category}
                  </p>

                  <h3 className="mt-3 text-xl font-bold text-[#153f32] sm:text-2xl">
                    {activity.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#6b756f]">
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