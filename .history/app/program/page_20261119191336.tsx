
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Program",
  description:
    "Kenali program Yayasan Cakrawala Garda Indonesia.",
};

const programs = [
  {
    number: "01",
    title: "Pemberdayaan Masyarakat",
    description:
      "Program untuk mendorong potensi, kemandirian, dan kesejahteraan masyarakat.",
    icon: "🤝",
  },
  {
    number: "02",
    title: "Pendidikan",
    description:
      "Inisiatif untuk mendukung akses dan peningkatan kualitas pendidikan.",
    icon: "📚",
  },
  {
    number: "03",
    title: "Sosial dan Kemanusiaan",
    description:
      "Kegiatan kepedulian sosial dan kontribusi bagi masyarakat yang membutuhkan.",
    icon: "❤️",
  },
  {
    number: "04",
    title: "Lingkungan",
    description:
      "Upaya membangun kesadaran dan kepedulian terhadap kelestarian lingkungan.",
    icon: "🌱",
  },
];

export default function ProgramPage() {
  return (
    <main className="flex-1">

      {/* PAGE HEADER */}
      <section className="bg-[#153f32] py-24 text-white">
        <div className="container">
          <p className="mb-5 text-sm font-bold uppercase tracking-[3px] text-[#d8b76a]">
            Program Kami
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Membangun Perubahan,
            <span className="block text-[#d8b76a]">
              Bersama Masyarakat
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-white/75">
            Kenali berbagai bidang program dan kontribusi
            Yayasan Cakrawala Garda Indonesia dalam
            mendorong perubahan positif.
          </p>
        </div>
      </section>

      {/* PROGRAM LIST */}
      <section className="bg-[#f7f7f2] py-24">
        <div className="container">

          <div className="max-w-2xl">
            <p className="mb-4 text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
              Bidang Kontribusi
            </p>

            <h2 className="text-3xl font-bold text-[#153f32] sm:text-4xl">
              Program Unggulan Kami
            </h2>

            <p className="mt-5 leading-8 text-[#6b756f]">
              Setiap program dirancang untuk menjadi bagian
              dari upaya menciptakan manfaat bagi masyarakat.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2">
            {programs.map((program) => (
              <article
                key={program.number}
                className="group rounded-xl border border-[#e5e8e2] bg-white p-8 transition-all duration-300 hover:-translate-y-1 hover:border-[#d8b76a] hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold tracking-widest text-[#b18b3e]">
                    {program.number}
                  </span>

                  <span className="text-3xl">
                    {program.icon}
                  </span>
                </div>

                <h3 className="mt-8 text-xl font-bold text-[#153f32]">
                  {program.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-[#6b756f]">
                  {program.description}
                </p>

                <div className="mt-7 h-1 w-12 rounded-full bg-[#d8b76a] transition-all group-hover:w-20" />
              </article>
            ))}
          </div>

        </div>
      </section>

    </main>
  );
}
