import type { Metadata } from "next";
import Link from "next/link";
import PillarGrid from "./PillarGrid";

export const metadata: Metadata = {
  title: "Program",
  description:
    "Program Yayasan Cakrawala Garda Indonesia di bidang sosial, kebencanaan, pendidikan, dan pemberdayaan ekonomi.",
};

const pillars = [
  {
    number: "01",
    title: "Sosial dan Kemasyarakatan",
    description:
      "Menghadirkan bantuan dan pendampingan bagi kelompok rentan serta warga yang membutuhkan.",
    focus: [
      "Aksi sosial di tengah masyarakat",
      "Bantuan bagi kelompok rentan",
      "Konsultasi dan pendampingan advokasi",
    ],
  },
  {
    number: "02",
    title: "Relawan dan Tanggap Bencana",
    description:
      "Menghimpun relawan dan menyalurkan bantuan bagi warga yang terdampak bencana atau keadaan darurat.",
    focus: [
      "Koordinasi dan pembekalan relawan",
      "Bantuan tanggap bencana",
      "Pendampingan korban dan keluarga",
    ],
  },
  {
    number: "03",
    title: "Pendidikan dan Pelatihan Kerja",
    description:
      "Membekali peserta dengan pengetahuan dan keterampilan untuk membuka peluang kerja, termasuk di luar negeri.",
    focus: [
      "Pendidikan bahasa dan budaya asing",
      "Pelatihan keterampilan kerja",
      "Pengembangan karakter",
    ],
  },
  {
    number: "04",
    title: "Pemberdayaan dan Pendampingan UMKM",
    description:
      "Mendampingi pelaku usaha dalam mengembangkan produk, mengelola usaha, dan menjangkau peluang pasar.",
    focus: [
      "Pembinaan pelaku UMKM",
      "Pelatihan pengembangan usaha",
      "Penguatan ekonomi kreatif lokal",
    ],
  },
];

export default function ProgramPage() {
  return (
    <main className="flex-1">
      {/* HERO */}
      <section className="bg-[#153f32] py-20 text-white sm:py-24 lg:py-28">
        <div className="container">
          <p className="mb-5 text-xs font-bold uppercase tracking-[3px] text-[#d8b76a] sm:text-sm">
            Pengabdian Kami
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Ruang untuk Tumbuh,
            <span className="block text-[#d8b76a]">
              Bergerak, dan Berdaya
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
            Dari aksi sosial hingga pendampingan usaha, kami menjalankan
            program sesuai kebutuhan dan potensi warga.
          </p>

          <div
            aria-hidden="true"
            className="mt-9 h-1 w-20 rounded-full bg-[#d8b76a]"
          />
        </div>
      </section>

      {/* PILAR PROGRAM */}
      <section className="bg-[#f7f7f2] py-20 sm:py-24 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-4 text-xs font-bold uppercase tracking-[3px] text-[#b18b3e] sm:text-sm">
              Bidang Program
            </p>

            <h2 className="text-3xl font-bold text-[#153f32] sm:text-4xl lg:text-5xl">
              Empat Pilar, Satu Tujuan
            </h2>

            <p className="mt-5 text-lg leading-8 text-[#6b756f] sm:text-xl sm:leading-9">
              Kami berfokus pada kebutuhan sehari-hari, kesiapsiagaan,
              kesempatan belajar, dan penguatan usaha lokal.
            </p>
          </div>

          <PillarGrid pillars={pillars} />
        </div>
      </section>

      {/* AJAKAN BERKONTRIBUSI */}
      <section className="bg-white px-5 py-20 sm:py-24">
        <div className="container text-center">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#b18b3e] sm:text-sm">
            Mari Terlibat
          </p>

          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-bold leading-tight text-[#153f32] sm:text-4xl lg:text-5xl">
            Dukung Program Kami
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[#6b756f] sm:text-xl sm:leading-9">
            Bergabung sebagai anggota atau berdonasi untuk mendukung berbagai
            program bagi masyarakat.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="/anggota/daftar"
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#153f32] px-7 py-3 text-base font-semibold !text-white transition hover:bg-[#102f26] hover:!text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
            >
              Daftar Menjadi Anggota
            </Link>

            <Link
              href="/donasi"
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#153f32] px-7 py-3 text-base font-semibold text-[#153f32] transition hover:bg-[#edf3ef] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] focus-visible:ring-offset-2"
            >
              Donasi Sekarang
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}