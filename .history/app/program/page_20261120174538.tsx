
import type { Metadata } from "next";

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
      "Pendampingan masyarakat",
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
      "Mendorong peningkatan kualitas sumber daya manusia melalui pendidikan nonformal, pelatihan keterampilan, pengembangan karakter, dan peningkatan kompetensi kerja.",
    focus: [
      "Pendidikan dan pengembangan karakter",
      "Pelatihan keterampilan kerja",
      "Peningkatan kompetensi SDM",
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
      <section className="bg-[#153f32] py-24 text-white">
        <div className="container">
          <p className="mb-5 text-sm font-bold uppercase tracking-[3px] text-[#d8b76a]">
            Pilar dan Program Kami
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Empat Pilar untuk
            <span className="block text-[#d8b76a]">
              Membangun Masyarakat
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
            Berlandaskan kepedulian, pengabdian, pendidikan,
            dan pemberdayaan, Yayasan Cakrawala Garda Indonesia
            menghadirkan berbagai inisiatif untuk memberikan
            manfaat nyata bagi masyarakat.
          </p>
        </div>
      </section>

      {/* FOUR PILLARS */}
      <section className="bg-[#f7f7f2] py-24">
        <div className="container">

          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-4 text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
              Fokus Pengabdian
            </p>

            <h2 className="text-3xl font-bold text-[#153f32] sm:text-4xl">
              Empat Pilar Utama Yayasan
            </h2>

            <p className="mt-5 leading-8 text-[#6b756f]">
              Setiap pilar menjadi landasan dalam menjalankan
              program dan kegiatan yang berorientasi pada
              kebermanfaatan serta kemandirian masyarakat.
            </p>
          </div>

          <div className="mt-16 grid gap-7 md:grid-cols-2">
            {pillars.map((pillar) => (
              <article
                key={pillar.number}
                className="group rounded-2xl border border-[#e5e8e2] bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:border-[#d8b76a] hover:shadow-xl sm:p-10"
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl font-bold text-[#d8b76a]">
                    {pillar.number}
                  </span>

                  <div className="h-1 w-14 rounded-full bg-[#d8b76a] transition-all duration-300 group-hover:w-24" />
                </div>

                <h3 className="mt-8 text-2xl font-bold leading-snug text-[#153f32]">
                  {pillar.title}
                </h3>

                <p className="mt-5 text-sm leading-8 text-[#6b756f]">
                  {pillar.description}
                </p>

                <div className="mt-8 border-t border-[#e5e8e2] pt-6">
                  <p className="mb-4 text-xs font-bold uppercase tracking-widest text-[#b18b3e]">
                    Ruang Lingkup
                  </p>

                  <ul className="space-y-3">
                    {pillar.focus.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm text-[#526159]"
                      >
                        <span className="mt-1 text-[#b18b3e]">●</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>

        </div>
      </section>

      {/* CLOSING */}
      <section className="bg-white py-20">
        <div className="container text-center">
          <p className="text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
            Bersama Kita Bertumbuh
          </p>

          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-bold leading-tight text-[#153f32] sm:text-4xl">
            Setiap Kepedulian Menghadirkan Harapan
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-8 text-[#6b756f]">
            Mari mengambil bagian dalam berbagai upaya
            membangun masyarakat yang lebih peduli,
            tangguh, mandiri, dan berdaya.
          </p>
        </div>
      </section>

    </main>
  );
}
