
import Link from "next/link";
import Image from "next/image";

export default function About() {
  return (
    <section
      id="tentang-kami"
      className="scroll-mt-20 overflow-hidden bg-[#f7f7f2] py-14 sm:py-20 lg:py-24"
    >
      <div className="container mx-auto flex flex-col gap-8 px-5 sm:gap-10 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">

        {/* CONTENT */}
        <div className="order-1 min-w-0">
          <p className="mb-4 text-xs font-bold uppercase tracking-[3px] text-[#b18b3e] sm:text-sm">
            Tentang Kami
          </p>

          <h2 className="max-w-xl text-3xl font-bold leading-tight text-[#153f32] sm:text-4xl lg:text-5xl">
            Mengenal Lebih Dekat
            <span className="block text-[#b18b3e]">
              Cakrawala Garda Indonesia
            </span>
          </h2>

          <p className="mt-6 text-sm leading-7 text-[#6b756f] sm:mt-7 sm:text-base sm:leading-8">
            Yayasan Cakrawala Garda Indonesia telah menjalani berbagai
            program dan kegiatan dari awal terbentuk sebagai wujud
            komitmen dalam memberikan kontribusi nyata bagi masyarakat.
            Seiring berjalannya waktu, yayasan terus bertumbuh dan
            mengembangkan program-program yang selaras dengan kebutuhan
            masyarakat, dengan harapan dapat menghadirkan manfaat yang
            lebih luas dan berkelanjutan.
          </p>

          <p className="mt-5 text-sm leading-7 text-[#6b756f] sm:mt-6 sm:text-base sm:leading-8">
            Dalam menjalankan visi dan misinya, Yayasan Cakrawala Garda
            Indonesia berlandaskan pada empat pilar utama, yaitu...
          </p>

          {/* BUTTON - DESKTOP */}
          <Link
            href="/program"
            className="mt-6 hidden items-center justify-center rounded-md bg-[#153f32] px-6 py-3 text-sm font-semibold !text-white transition-colors hover:bg-[#2b7761] hover:!text-white focus:!text-white active:!text-white lg:inline-flex"
          >
            Selengkapnya
            <span className="ml-2">→</span>
          </Link>
        </div>

        {/* IMAGE SECTION */}
        <div className="order-2 flex w-full min-w-0 flex-col items-center">
          <div className="relative mx-auto w-full min-w-0 max-w-xl lg:max-w-none">

            {/* MAIN IMAGE */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl shadow-xl sm:rounded-2xl">
              <Image
                src="/images/gandeng.png"
                alt="Kegiatan Yayasan Cakrawala Garda Indonesia"
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="object-contain"
              />
            </div>

            {/* SMALL IMAGE */}
            <div className="absolute -bottom-3 left-3 h-20 w-20 overflow-hidden rounded-lg border-2 border-[#d8b76a] bg-white shadow-lg sm:-bottom-5 sm:-left-5 sm:h-28 sm:w-28">
              <Image
                src="/images/3d-indo.png"
                alt="Ilustrasi peta Indonesia"
                fill
                sizes="(max-width: 639px) 80px, 112px"
                className="object-contain p-1"
              />
            </div>
          </div>

          {/* BUTTON - MOBILE */}
          <Link
            href="/program"
            className="mt-8 inline-flex items-center justify-center rounded-md bg-[#153f32] px-6 py-3 text-sm font-semibold !text-white transition-colors hover:bg-[#2b7761] hover:!text-white focus:!text-white active:!text-white lg:hidden"
          >
            Selengkapnya
            <span className="ml-2">→</span>
          </Link>
        </div>

      </div>
    </section>
  );
}
