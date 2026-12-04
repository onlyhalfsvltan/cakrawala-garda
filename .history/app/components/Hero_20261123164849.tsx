
import Link from "next/link";
import Image from "next/image";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#153f32] text-white">
      {/* Decorative Background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border-[40px] border-white" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full border-[40px] border-[#d8b76a]" />
      </div>

      <div className="container relative grid min-h-[570px] items-center gap-10 py-16 lg:grid-cols-2 lg:gap-12 lg:py-20">

        {/* TEXT CONTENT */}
        <div className="max-w-2xl">
          <p className="mb-6 text-sm font-semibold uppercase tracking-[3px] text-[#d8b76a]">
            Yayasan Cakrawala Garda Indonesia
          </p>

          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            <span className="text-red-500">
              Bersama Membangun
            </span>

            <span className="block text-white">
              Indonesia Lebih Bercahaya
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
            Menjadi bagian dari perubahan melalui kepedulian,
            kolaborasi, dan aksi nyata untuk masyarakat Indonesia.
          </p>

          {/* BUTTONS - DESKTOP */}
          <div className="mt-10 hidden flex-wrap gap-4 lg:flex">
            <Link
              href="#tentang-kami"
              className="rounded-md bg-[#d8b76a] px-7 py-4 text-sm font-bold text-[#153f32] transition hover:bg-[#c7a653]"
            >
              Tentang Kami
            </Link>

            <Link
              href="/donasi"
              className="rounded-md border border-white/50 px-7 py-4 text-sm font-semibold text-white transition hover:bg-white hover:text-[#153f32]"
            >
              Donasi Sekarang
            </Link>
          </div>
        </div>

        {/* FOTO KEMANUSIAAN */}
        <div className="relative w-full">
          <div className="relative w-full overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
            <Image
              src="/images/kemanusiaan1.png"
              alt="Kegiatan kemanusiaan Yayasan Cakrawala Garda Indonesia"
              width={1200}
              height={800}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="block h-auto w-full"
            />
          </div>
        </div>

        {/* BUTTONS - MOBILE */}
        <div className="flex flex-wrap gap-4 lg:hidden">
          <Link
            href="#tentang-kami"
            className="rounded-md bg-[#d8b76a] px-7 py-4 text-sm font-bold text-[#153f32] transition hover:bg-[#c7a653]"
          >
            Tentang Kami
          </Link>

          <Link
            href="/donasi"
            className="rounded-md border border-white/50 px-7 py-4 text-sm font-semibold text-white transition hover:bg-white hover:text-[#153f32]"
          >
            Donasi Sekarang
          </Link>
        </div>

      </div>
    </section>
  );
}
