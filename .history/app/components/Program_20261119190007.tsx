
import Link from "next/link";

const programs = [
  {
    number: "01",
    icon: "🤝",
    title: "Pemberdayaan Masyarakat",
    description:
      "Mendorong kemandirian masyarakat melalui kegiatan pemberdayaan dan pengembangan potensi.",
  },
  {
    number: "02",
    icon: "📚",
    title: "Pendidikan",
    description:
      "Mendukung peningkatan kualitas pendidikan dan kesempatan belajar bagi masyarakat.",
  },
  {
    number: "03",
    icon: "🌱",
    title: "Sosial dan Kemanusiaan",
    description:
      "Menghadirkan kepedulian melalui kegiatan sosial dan aksi kemanusiaan.",
  },
  {
    number: "04",
    icon: "🌍",
    title: "Lingkungan",
    description:
      "Mendorong kesadaran dan partisipasi masyarakat dalam menjaga lingkungan.",
  },
];

export default function Programs() {
  return (
    <section className="bg-white py-24">
      <div className="container">

        {/* SECTION HEADER */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-4 text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
            Program Kami
          </p>

          <h2 className="text-3xl font-bold leading-tight text-[#153f32] sm:text-4xl">
            Bersama Menghadirkan
            <span className="block text-[#b18b3e]">
              Perubahan Positif
            </span>
          </h2>

          <p className="mt-5 text-base leading-8 text-[#6b756f]">
            Berbagai bidang program menjadi wujud komitmen kami
            dalam membangun masyarakat yang lebih peduli dan berdaya.
          </p>
        </div>

        {/* PROGRAM CARDS */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {programs.map((program) => (
            <article
              key={program.number}
              className="group relative flex min-h-[300px] flex-col rounded-xl border border-[#e5e8e2] bg-[#f7f7f2] p-7 transition-all duration-300 hover:-translate-y-2 hover:border-[#d8b76a] hover:shadow-xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold tracking-widest text-[#b18b3e]">
                  {program.number}
                </span>

                <span className="text-3xl">
                  {program.icon}
                </span>
              </div>

              <h3 className="mt-9 text-xl font-bold leading-snug text-[#153f32]">
                {program.title}
              </h3>

              <p className="mt-4 flex-1 text-sm leading-7 text-[#6b756f]">
                {program.description}
              </p>

              <div className="mt-7 h-1 w-12 rounded-full bg-[#d8b76a] transition-all duration-300 group-hover:w-20" />
            </article>
          ))}
        </div>

        {/* ACTION */}
        <div className="mt-12 text-center">
          <Link
            href="/program"
            className="inline-flex rounded-md border border-[#153f32] px-7 py-3.5 text-sm font-semibold text-[#153f32] transition-colors hover:bg-[#153f32] hover:!text-white"
          >
            Lihat Semua Program
          </Link>
        </div>

      </div>
    </section>
  );
}
