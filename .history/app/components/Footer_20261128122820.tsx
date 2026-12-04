
import Image from "next/image";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto w-full overflow-hidden bg-[#102f26] text-white">
      <div className="container grid min-w-0 grid-cols-1 gap-10 py-12 sm:gap-12 sm:py-14 md:grid-cols-2 lg:grid-cols-3 lg:py-16">
        {/* IDENTITAS YAYASAN */}
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <Image
              src="/images/ycgi.png"
              alt="Logo Yayasan Cakrawala Garda Indonesia"
              width={58}
              height={58}
              className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14"
            />

            <div className="min-w-0">
              <h3 className="text-sm font-bold tracking-wide">
                CAKRAWALA GARDA
              </h3>
              <p className="mt-1 text-[10px] tracking-[2px] text-[#d8b76a]">
                INDONESIA
              </p>
            </div>
          </div>

          <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">
            Berdiri Atas Gerakan Hati Nurani.
            <br />
            Sejak 2023.
          </p>
        </div>

        {/* KONTAK */}
        <div className="min-w-0">
          <h3 className="mb-5 text-sm font-bold text-[#d8b76a]">
            Informasi Kontak
          </h3>

          <div className="space-y-4 break-words text-sm leading-7 text-white/70">
            {/* LOKASI GOOGLE MAPS */}
            <div>
              <p className="font-semibold text-white">Lokasi</p>

              <Link
                href="https://maps.app.goo.gl/84cjJtZT1C54YKG49"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-2 text-white/70 transition-colors hover:text-[#d8b76a]"
              >
                Lihat Lokasi di Google Maps
                <span aria-hidden="true">↗</span>
              </Link>
            </div>

            {/* EMAIL */}
            <p>
              <span className="font-semibold text-white">Email</span>
              <br />
              <a
                href="mailto:yayasancakrawalaa@gmail.com"
                className="transition-colors hover:text-[#d8b76a]"
              >
                yayasancakrawalaa@gmail.com
              </a>
            </p>

            {/* TELEPON */}
            <p>
              <span className="font-semibold text-white">Telepon</span>
              <br />
              Nomor kontak yayasan akan ditambahkan.
            </p>
          </div>
        </div>

        {/* MEDIA SOSIAL */}
        <div className="min-w-0">
          <h3 className="mb-5 text-sm font-bold text-[#d8b76a]">
            Media Sosial
          </h3>

          <p className="text-sm leading-7 text-white/70">
            Ikuti perkembangan dan aktivitas Yayasan Cakrawala Garda
            Indonesia melalui media sosial resmi kami.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <span className="rounded-md border border-white/20 px-4 py-2 text-xs text-white/70">
              Instagram
            </span>
            <span className="rounded-md border border-white/20 px-4 py-2 text-xs text-white/70">
              Facebook
            </span>
          </div>
        </div>
      </div>

      {/* COPYRIGHT */}
      <div className="border-t border-white/10">
        <div className="container px-4 py-5 text-center text-[11px] leading-6 text-white/50 sm:text-xs">
          © 2026 Yayasan Cakrawala Garda Indonesia.
          <br className="sm:hidden" /> Seluruh Hak Cipta Dilindungi.
        </div>
      </div>
    </footer>
  );
}
