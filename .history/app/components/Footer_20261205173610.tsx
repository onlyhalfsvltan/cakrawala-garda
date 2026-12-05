
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="mt-auto w-full overflow-hidden bg-[#102f26] text-white">
      <div className="container mx-auto grid min-w-0 grid-cols-1 gap-10 px-5 py-12 sm:px-6 sm:py-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-12 lg:px-8 lg:py-16">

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

        {/* INFORMASI KONTAK */}
        <div className="min-w-0">
          <h3 className="mb-5 text-sm font-bold text-[#d8b76a]">
            Informasi Kontak
          </h3>

          <div className="space-y-4 break-words text-sm leading-7 text-white/70">

            {/* LOKASI */}
            <div>
              <p className="font-semibold text-white">
                Lokasi
              </p>

              <a
                href="https://maps.app.goo.gl/84cjJtZT1C54YKG49"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-2 transition-colors hover:text-[#d8b76a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d8b76a]"
              >
                Lihat Lokasi di Google Maps
                <span aria-hidden="true">↗</span>
              </a>
            </div>

            {/* EMAIL */}
            <div>
              <p className="font-semibold text-white">
                Email
              </p>

              <a
                href="mailto:yayasancakrawalaa@gmail.com"
                className="transition-colors hover:text-[#d8b76a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d8b76a]"
              >
                yayasancakrawalaa@gmail.com
              </a>
            </div>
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

          <p className="mt-4 text-xs leading-6 text-white/45">
            Instagram dan Facebook resmi yayasan.
          </p>
        </div>
      </div>

      {/* COPYRIGHT */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-5 py-5 text-center text-[11px] leading-6 text-white/50 sm:px-6 sm:text-xs lg:px-8">
          © 2026 Yayasan Cakrawala Garda Indonesia.
          <br className="sm:hidden" />
          {" "}Seluruh Hak Cipta Dilindungi.
        </div>
      </div>
    </footer>
  );
}
