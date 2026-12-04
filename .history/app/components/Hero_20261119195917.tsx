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

        {/* VISUAL PLACEHOLDER */}
        <div className="relative hidden h-[380px] items-center justify-center rounded-2xl border border-white/15 bg-white/5 p-8 lg:flex">
          <div className="absolute inset-5 rounded-xl border border-[#d8b76a]/30" />

          <div className="relative text-center">
            <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border border-[#d8b76a]/50 bg-white/5">
              <span className="text-4xl font-bold text-[#d8b76a]">
                YCGI
              </span>
            </div>

            <p className="mt-6 text-sm font-semibold tracking-[3px] text-white/80">
              PEDULI · BERDAYA · BERSAMA
            </p>

            <p className="mt-3 text-xs text-white/50">
              Yayasan Cakrawala Garda Indonesia
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
