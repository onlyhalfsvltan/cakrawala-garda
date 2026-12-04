
import Link from "next/link";
import Image from "next/image";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#153f32] text-white">
      {/* DECORATIVE BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-10">
        <div className="absolute -right-32 -top-32 h-64 w-64 rounded-full border-[30px] border-white sm:h-96 sm:w-96 sm:border-[40px]" />
        <div className="absolute -bottom-40 -left-20 h-64 w-64 rounded-full border-[30px] border-[#d8b76a] sm:h-96 sm:w-96 sm:border-[40px]" />
      </div>

      <div className="container relative grid min-w-0 items-center gap-9 py-12 sm:gap-12 sm:py-16 lg:min-h-[570px] lg:grid-cols-2 lg:gap-12 lg:py-20">
        {/* TEXT CONTENT */}
        <div className="min-w-0 max-w-2xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[2px] text-[#d8b76a] sm:mb-6 sm:text-sm sm:tracking-[3px]">
            Yayasan Cakrawala Garda Indonesia
          </p>

          <h1 className="text-3xl font-bold leading-[1.2] tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            <span className="text-red-500">
              Bersama Membangun
            </span>

            <span className="mt-1 block text-white">
              Indonesia Lebih Bercahaya
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:mt-7 sm:text-base sm:leading-8 lg:text-lg">
            Menjadi bagian dari perubahan melalui kepedulian,
            kolaborasi, dan aksi nyata untuk masyarakat Indonesia.
          </p>

          {/* BUTTONS DESKTOP */}
          <div className="mt-8 hidden flex-wrap gap-4 lg:flex">
            <Link
              href="#tentang-kami"
              className="inline-flex items-center justify-center rounded-md bg-[#d8b76a] px-7 py-4 text-sm font-bold text-[#153f32] transition hover:bg-[#c7a653]"
            >
              Tentang Kami
            </Link>

            <Link
              href="/donasi"
              className="inline-flex items-center justify-center rounded-md border border-white/50 px-7 py-4 text-sm font-semibold text-white transition hover:bg-white hover:text-[#153f32]"
            >
              Donasi Sekarang
            </Link>
          </div>
        </div>

        {/* HERO IMAGE */}
        <div className="relative min-w-0 w-full">
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl border border-white/15 shadow-2xl sm:rounded-2xl">
            <Image
              src="/images/kemanusiaan1.png"
              alt="Kegiatan kemanusiaan Yayasan Cakrawala Garda Indonesia"
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* BUTTONS MOBILE AND TABLET */}
        <div className="grid w-full grid-cols-2 gap-3 lg:hidden sm:gap-4">
          <Link
            href="#tentang-kami"
            className="flex min-h-12 items-center justify-center rounded-md bg-[#d8b76a] px-3 py-3 text-center text-xs font-bold text-[#153f32] transition hover:bg-[#c7a653] sm:text-sm"
          >
            Tentang Kami
          </Link>

          <Link
            href="/donasi"
            className="flex min-h-12 items-center justify-center rounded-md border border-white/50 px-3 py-3 text-center text-xs font-semibold text-white transition hover:bg-white hover:text-[#153f32] sm:text-sm"
          >
            Donasi Sekarang
          </Link>
        </div>
      </div>
    </section>
  );
}
