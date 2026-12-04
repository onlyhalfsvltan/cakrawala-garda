import Link from "next/link";
import Image from "next/image";

export default function About() {
  return (
    <section id="tentang-kami" className="bg-[#f7f7f2] py-24">
      <div className="container grid items-center gap-14 lg:grid-cols-2">

        {/* CONTENT */}
        <div>
          <p className="mb-4 text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
            Tentang Kami
          </p>

          <h2 className="max-w-xl text-3xl font-bold leading-tight text-[#153f32] sm:text-4xl lg:text-5xl">
            Mengenal Lebih Dekat
            <span className="block text-[#b18b3e]">
              Cakrawala Garda Indonesia
            </span>
          </h2>

          <p className="mt-7 text-base leading-8 text-[#6b756f]">
            Yayasan Cakrawala Garda Indonesia telah menjalani berbagai program dan kegiatan dari awal terbentuk sebagai wujud komitmen dalam memberikan kontribusi nyata bagi masyarakat. Seiring berjalannya waktu, yayasan terus bertumbuh dan mengembangkan program-program yang selaras dengan kebutuhan masyarakat, dengan harapan dapat menghadirkan manfaat yang lebih luas dan berkelanjutan.
          </p>
          <br />
          <p className="mt-4 text-base leading-8 text-[#6b756f]">
            Dalam menjalankan visi dan misinya, Yayasan Cakrawala Garda Indonesia berlandaskan pada empat pilar utama, yaitu:
          </p>
          <p className="mt-4 text-base leading-8 text-[#6b856f]">
            1. Pilar Sosial dan Kemasyarakatan, yang berfokus pada kepedulian sosial serta peningkatan kesejahteraan masyarakat, khususnya kelompok rentan dan masyarakat yang membutuhkan perhatian.
          </p>
          <p className="mt-4 text-base leading-8 text-[#6b756f]">
           2. Pilar Relawan dan Tanggap Bencana, yang diwujudkan melalui aksi kemanusiaan, penguatan solidaritas relawan, serta pendampingan bagi masyarakat dan keluarga yang terdampak bencana maupun krisis sosial dan ekonomi.
           </p>
          <p className="mt-4 text-base leading-8 text-[#6b756f]">
            3. Pilar Pendidikan dan Pelatihan Kerja, yang berorientasi pada pengembangan karakter, peningkatan kompetensi, serta pembentukan sumber daya manusia yang unggul, mandiri, dan berdaya saing.
          </p>
          <p className="mt-4 text-base leading-8 text-[#6b756f]">
            4. Pilar Pemberdayaan dan Pendampingan UMKM, yang berkomitmen mendorong pertumbuhan usaha mikro, kecil, dan menengah melalui pembinaan, pendampingan, pelatihan, serta pengembangan potensi ekonomi kreatif lokal.
          </p>

          <Link
            href="/tentang-kami"
            className="mt-9 inline-flex rounded-md bg-[#153f32] px-7 py-4 text-sm font-semibold !text-white transition-colors hover:bg-[#2b7761] hover:!text-white"
          >
            Selengkapnya
          </Link>
        </div>

        {/* VISUAL PLACEHOLDER */}
        <div className="relative">
          <div className="relative flex min-h-[380px] items-center justify-center overflow-hidden rounded-2xl bg-[#153f32] p-10">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
            <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full border-[35px] border-[#d8b76a]/20" />

            <div className="relative text-center">
              <p className="text-5xl font-bold text-[#d8b76a]">
                YCGI
              </p>

              <p className="mt-5 text-sm font-semibold tracking-[3px] text-white">
                PEDULI · BERDAYA · BERSAMA
              </p>

              <p className="mt-3 text-xs text-white/60">
                Yayasan Cakrawala Garda Indonesia
              </p>
            </div>
          </div>

          <div className="absolute -bottom-5 -left-5 hidden h-24 w-24 rounded-xl border-2 border-[#d8b76a] lg:block" />
        </div>

      </div>
    </section>
  );
}
