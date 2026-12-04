import Link from "next/link";
import Image from "next/image";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#153f32] text-white">
      {/* Decorative background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border-[40px] border-white" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full border-[40px] border-[#d8b76a]" />
      </div>

      <div className="container relative grid min-h-[570px] items-center gap-12 py-20 lg:grid-cols-2">
        {/* TEXT */}
        <div className="max-w-2xl">
          <p className="mb-6 text-sm font-semibold uppercase tracking-[3px] text-[#d8b76a]">
            Yayasan Cakrawala Garda Indonesia
          </p>

          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Bersama Membangun
            <span className="block text-[#d8b76a]">
              Masa Depan Lebih Baik
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
            Menjadi bagian dari perubahan melalui kepedulian,
            kolaborasi, dan aksi nyata untuk masyarakat Indonesia.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/tentang-kami"
              className="rounded-md bg-[#d8b76a] px-7 py-4 text-sm font-bold text-[#153f32] transition hover:bg-[#c7a653]"
            >
              Kenali Kami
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
<div className="relative h-[300px] sm:h-[380px] lg:h-[420px]">
  <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
    <Image
      src="/images/kemanusiaan.png"
      alt="Kegiatan kemanusiaan Yayasan Cakrawala Garda Indonesia"
      fill
      priority
      sizes="(max-width: 1024px) 100vw, 50vw"
      className="object-cover transition-transform duration-700 hover:scale-105"
    />
  </div>

  <div className="absolute -bottom-5 -left-5 h-24 w-24 rounded-xl border-2 border-[#d8b76a]" />
</div>

      </div>
    </section>
  );
}
