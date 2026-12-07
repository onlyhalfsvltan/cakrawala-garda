
import type { Metadata } from "next";
import PillarGrid from "./PillarGrid";

export const metadata: Metadata = {
  title: "Program",
  description:
    "Empat pilar utama Yayasan Cakrawala Garda Indonesia dalam bidang sosial, kemanusiaan, pendidikan, dan pemberdayaan ekonomi.",
};

const pillars = [
  {
    number: "01",
    title: "Sosial dan Kemasyarakatan",
    description:
      "Membangun kepedulian dan solidaritas sosial melalui berbagai kegiatan yang berorientasi pada peningkatan kesejahteraan masyarakat, khususnya kelompok rentan dan masyarakat yang membutuhkan perhatian.",
    focus: [
      "Aksi sosial dan kepedulian masyarakat",
      "Bantuan bagi kelompok rentan",
      "Konsultasi dan Pendampingan Advokasi",
    ],
  },
  {
    number: "02",
    title: "Relawan dan Tanggap Bencana",
    description:
      "Menggerakkan semangat kerelawanan dan aksi kemanusiaan dalam membantu masyarakat yang terdampak bencana maupun kondisi darurat sosial dan ekonomi.",
    focus: [
      "Pengembangan dan koordinasi relawan",
      "Bantuan tanggap bencana",
      "Pendampingan korban dan keluarga terdampak",
    ],
  },
  {
    number: "03",
    title: "Pendidikan dan Pelatihan Kerja",
    description:
      "Mendorong peningkatan kualitas sumber daya manusia melalui pendidikan dan jenjang karir ke luar negeri.",
    focus: [
      "Pendidikan bahasa asing dan budaya asing",
      "Pelatihan keterampilan kerja",
      "Pengembangan karakter",
    ],
  },
  {
    number: "04",
    title: "Pemberdayaan dan Pendampingan UMKM",
    description:
      "Mendukung kemandirian ekonomi masyarakat melalui pembinaan, pendampingan, pelatihan usaha, serta pengembangan potensi UMKM dan ekonomi kreatif lokal.",
    focus: [
      "Pembinaan dan pendampingan UMKM",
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
            Empat Pilar untuk
            <span className="block text-[#d8b76a]">
              Membangun Masyarakat
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
            Berlandaskan kepedulian, pendidikan,
            dan pemberdayaan, Yayasan Cakrawala Garda Indonesia
            menghadirkan berbagai inisiatif untuk memberikan
            manfaat nyata bagi masyarakat.
          </p>
        </div>
      </section>

      {/* FOUR PILLARS */}
      <section className="bg-[#f7f7f2] py-20 sm:py-24 lg:py-28">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-4 text-xs font-bold uppercase tracking-[3px] text-[#b18b3e] sm:text-sm">
              Fokus Pengabdian
            </p>

            <h2 className="text-3xl font-bold text-[#153f32] sm:text-4xl lg:text-5xl">
              Empat Pilar Utama Yayasan
            </h2>

            <p className="mt-5 text-lg leading-8 text-[#6b756f] sm:text-xl sm:leading-9">
              Setiap pilar menjadi landasan dalam menjalankan
              program dan kegiatan yang berorientasi pada
              kebermanfaatan serta kemandirian masyarakat.
            </p>
          </div>

          <PillarGrid pillars={pillars} />
        </div>
      </section>

      {/* CLOSING */}
      <section className="bg-white py-20 sm:py-24">
        <div className="container text-center">
          <p className="text-xs font-bold uppercase tracking-[3px] text-[#b18b3e] sm:text-sm">
            Bersama Kita Bertumbuh
          </p>

          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-bold leading-tight text-[#153f32] sm:text-4xl lg:text-5xl">
            Setiap Kepedulian Menghadirkan Harapan
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-[#6b756f] sm:text-xl sm:leading-9">
            Mari mengambil bagian dalam berbagai upaya
            membangun masyarakat yang lebih terampil,
            tangguh, mandiri, dan berdaya.
          </p>
        </div>
      </section>
    </main>
  );
}
