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
            Dalam menjalankan visi dan misinya, Yayasan Cakrawala Garda Indonesia berlandaskan pada empat pilar utama, yaitu....
          <Link
            href="/program"
            className="mt-9 inline-flex rounded-md bg-[#153f32] px-7 py-4 text-sm font-semibold !text-white transition-colors hover:bg-[#2b7761] hover:!text-white"
          >
            Selengkapnya
          </Link>
          </p>
        </div>

        {/* FOTO YAYASAN */}
        <div className="relative">
            <div className="relative min-h-[380px] overflow-hidden rounded-2xl shadow-xl">
                <Image src="/images/gandeng.png" alt="Kegiatan Yayasan Cakrawala Garda Indonesia" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover"/>
                </div>

  <div className="absolute -bottom-5 -left-5 hidden h-28 w-28 overflow-hidden rounded-xl border-2 border-[#d8b76a] shadow-lg lg:block">
  <Image
    src="/images/foto-tambahan.png"
    alt="Dokumentasi kegiatan yayasan"
    fill
    sizes="112px"
    className="object-cover"
  />
</div>
</div>
      </div>
    </section>
  );
}
