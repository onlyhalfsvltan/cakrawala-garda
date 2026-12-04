import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Berita",
  description:
    "Informasi, kabar, dan berita terbaru Yayasan Cakrawala Garda Indonesia.",
};

const news = [
  {
    number: "01",
    category: "Kegiatan Sosial",
    date: "20 November 2026",
    title: "Kegiatan Kepedulian Sosial kepada Masyarakat",
    description:
      "Berbagai upaya kepedulian sosial dilakukan sebagai bentuk kontribusi yayasan dalam membantu masyarakat yang membutuhkan.",
  },
  {
    number: "02",
    category: "Kemanusiaan",
    date: "20 November 2026",
    title: "Membangun Semangat Kerelawanan dan Kemanusiaan",
    description:
      "Mengajak masyarakat untuk berpartisipasi dalam kegiatan sosial dan kemanusiaan melalui semangat gotong royong.",
  },
  {
    number: "03",
    category: "Pendidikan",
    date: "20 November 2026",
    title: "Mendorong Peningkatan Kualitas Sumber Daya Manusia",
    description:
      "Pendidikan dan pelatihan menjadi salah satu langkah penting dalam menciptakan masyarakat yang mandiri dan berdaya.",
  },
];

export default function BeritaPage() {
  return (
    <main className="flex-1">
      {/* HERO */}
      <section className="bg-[#153f32] py-24 text-white">
        <div className="container">
          <p className="mb-5 text-sm font-bold uppercase tracking-[3px] text-[#d8b76a]">
            Halaman Berita dan Informasi
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Kabar dan Cerita
            <span className="block text-[#d8b76a]">
              dari Cakrawala Garda
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
            Ikuti informasi, perkembangan, dan berbagai cerita
            kegiatan Yayasan Cakrawala Garda Indonesia dalam
            menjalankan misi sosial dan kemanusiaan.
          </p>
        </div>
      </section>

      {/* NEWS INTRO */}
      <section className="bg-white py-16">
        <div className="container">
          <p className="text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
            Kabar Terbaru
          </p>

          <h2 className="mt-4 text-3xl font-bold text-[#153f32] sm:text-4xl">
            Berita dan Informasi Yayasan
          </h2>

          <p className="mt-5 max-w-2xl leading-8 text-[#6b756f]">
            Temukan berbagai informasi mengenai aktivitas,
            program, serta perkembangan Yayasan Cakrawala Garda
            Indonesia.
          </p>
        </div>
      </section>

      {/* NEWS GRID */}
      <section className="bg-[#f7f7f2] py-20">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {news.map((item) => (
              <article
                key={item.number}
                className="group overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* IMAGE PLACEHOLDER */}
                <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-[#153f32]">
                  <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border-[25px] border-white/10" />
                  <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full border-[25px] border-[#d8b76a]/20" />

                  <div className="relative text-center">
                    <span className="text-5xl">📰</span>
                    <p className="mt-4 text-xs font-bold uppercase tracking-[3px] text-white/70">
                      Foto Berita
                    </p>
                  </div>
                </div>

                {/* CONTENT */}
                <div className="p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#b18b3e]">
                      {item.category}
                    </span>

                    <span className="text-xs text-[#8b968e]">
                      {item.date}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold leading-snug text-[#153f32] transition-colors group-hover:text-[#b18b3e]">
                    {item.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-[#6b756f]">
                    {item.description}
                  </p>

                  <div className="mt-7 border-t border-[#e5e8e2] pt-5">
                    <span className="text-sm font-bold text-[#153f32]">
                      Segera Hadir
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}