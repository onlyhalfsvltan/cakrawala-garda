
import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Galeri",
  description:
    "Galeri dokumentasi kegiatan Yayasan Cakrawala Garda Indonesia.",
};

const gallery = [
  {
    id: 1,
    title: "Kegiatan Sosial",
    category: "Sosial dan Kemasyarakatan",
    image: "/images/kegiatan1.jpg",
  },
  {
    id: 2,
    title: "Aksi Kemanusiaan",
    category: "Relawan dan Tanggap Bencana",
    image: "/images/kegiatan2.jpg",
  },
  {
    id: 3,
    title: "Kegiatan Pendidikan",
    category: "Pendidikan dan Pelatihan Kerja",
    image: "/images/kegiatan3.jpg",
  },
  {
    id: 4,
    title: "Pemberdayaan UMKM",
    category: "Pemberdayaan UMKM",
    image: "/images/kegiatan4.jpg",
  },
  {
    id: 5,
    title: "Kebersamaan Relawan",
    category: "Relawan dan Tanggap Bencana",
    image: "/images/kegiatan5.jpg",
  },
  {
    id: 6,
    title: "Pendampingan Masyarakat",
    category: "Sosial dan Kemasyarakatan",
    image: "/images/kegiatan6.jpg",
  },
  {
    id: 7,
    title: "Pelatihan Keterampilan",
    category: "Pendidikan dan Pelatihan Kerja",
    image: "/images/kegiatan7.jpg",
  },
  {
    id: 8,
    title: "Pengembangan Usaha Lokal",
    category: "Pemberdayaan UMKM",
    image: "/images/kegiatan8.jpg",
  },
];

export default function GaleriPage() {
  return (
    <main className="flex-1">
      {/* HERO */}
      <section className="bg-[#153f32] py-24 text-white">
        <div className="container">
          <p className="mb-5 text-sm font-bold uppercase tracking-[3px] text-[#d8b76a]">
            Dokumentasi Visual
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Setiap Momen,
            <span className="block text-[#d8b76a]">
              Menyimpan Cerita
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
            Melihat lebih dekat perjalanan, kebersamaan, dan
            berbagai aksi nyata Yayasan Cakrawala Garda Indonesia
            melalui dokumentasi kegiatan.
          </p>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="bg-white py-16">
        <div className="container">
          <p className="text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
            Galeri Kegiatan
          </p>

          <h2 className="mt-4 text-3xl font-bold text-[#153f32] sm:text-4xl">
            Dokumentasi Perjalanan Kami
          </h2>

          <p className="mt-5 max-w-2xl leading-8 text-[#6b756f]">
            Kumpulan dokumentasi yang menggambarkan berbagai
            kegiatan sosial, kemanusiaan, pendidikan, dan
            pemberdayaan masyarakat.
          </p>
        </div>
      </section>

      {/* GALLERY GRID */}
      <section className="bg-[#f7f7f2] py-20">
        <div className="container">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {gallery.map((item) => (
              <article
                key={item.id}
                className="group overflow-hidden rounded-xl border border-[#e5e8e2] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#e9eee8]">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#b18b3e] sm:text-xs">
                    {item.category}
                  </p>

                  <h3 className="mt-2 text-sm font-bold text-[#153f32] sm:text-base">
                    {item.title}
                  </h3>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
