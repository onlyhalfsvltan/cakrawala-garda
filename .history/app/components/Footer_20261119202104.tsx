
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="bg-[#102f26] text-white">
      <div className="container grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-3">

        {/* IDENTITAS YAYASAN */}
        <div>
          <div className="flex items-center gap-3">
            <Image
              src="/images/ycgi.png"
              alt="Logo Yayasan Cakrawala Garda Indonesia"
              width={58}
              height={58}
              className="h-14 w-14 object-contain"
            />

            <div>
              <h3 className="text-sm font-bold tracking-wide">
                CAKRAWALA GARDA
              </h3>
              <p className="mt-1 text-[10px] tracking-[2px] text-[#d8b76a]">
                INDONESIA
              </p>
            </div>
          </div>

          <p className="mt-6 max-w-sm text-sm leading-7 text-white/65">
            Yayasan Cakrawala Garda Indonesia berkomitmen
            membangun kepedulian, kolaborasi, dan kontribusi
            positif bagi masyarakat.
          </p>
        </div>

        {/* KONTAK */}
        <div>
          <h3 className="mb-6 text-sm font-bold text-[#d8b76a]">
            Informasi Kontak
          </h3>

          <div className="space-y-4 text-sm leading-7 text-white/70">
            <p>
              <span className="font-semibold text-white">
                Alamat
              </span>
              <br />
              Jl. Palmerah Barat No.21 Blok K, L, RT.1/RW.2,<br/>
              Gelora, Tanah Abang, Central Jakarta City, Jakarta 10270
            </p>

            <p>
              <span className="font-semibold text-white">
                Email
              </span>
              <br />
              yayasancakrawalaa@gmail.com
            </p>

            <p>
              <span className="font-semibold text-white">
                Telepon
              </span>
              <br />
              Nomor kontak yayasan akan ditambahkan.
            </p>
          </div>
        </div>

        {/* MEDIA SOSIAL */}
        <div>
          <h3 className="mb-6 text-sm font-bold text-[#d8b76a]">
            Media Sosial
          </h3>

          <p className="text-sm leading-7 text-white/70">
            Ikuti perkembangan dan aktivitas Yayasan
            Cakrawala Garda Indonesia melalui media sosial
            resmi kami.
          </p>

          <div className="mt-5 flex gap-3">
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
        <div className="container py-6 text-center text-xs text-white/50">
        © 2026 Yayasan Cakrawala Garda Indonesia.
          Seluruh Hak Cipta Dilindungi.
        </div>
      </div>
    </footer>
  );
}
