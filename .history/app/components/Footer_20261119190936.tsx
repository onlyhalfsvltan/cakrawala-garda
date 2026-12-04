
import Link from "next/link";
import Image from "next/image";

const footerLinks = [
  { label: "Beranda", href: "/" },
  { label: "Program", href: "/program" },
  { label: "Kegiatan", href: "/kegiatan" },
  { label: "Berita", href: "/berita" },
  { label: "Galeri", href: "/galeri" },
];

export default function Footer() {
  return (
    <footer className="bg-[#102f26] text-white">
      <div className="container grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">

        {/* BRAND */}
        <div className="lg:col-span-2">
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

          <p className="mt-6 max-w-md text-sm leading-7 text-white/65">
            Yayasan Cakrawala Garda Indonesia berkomitmen
            membangun kepedulian, kolaborasi, dan kontribusi
            positif bagi masyarakat.
          </p>
        </div>

        {/* NAVIGATION */}
        <div>
          <h3 className="mb-6 text-sm font-bold text-[#d8b76a]">
            Navigasi
          </h3>

          <ul className="space-y-4">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-white/70 transition-colors hover:text-[#d8b76a]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* CONTACT */}
        <div>
          <h3 className="mb-6 text-sm font-bold text-[#d8b76a]">
            Hubungi Kami
          </h3>

          <div className="space-y-4 text-sm leading-7 text-white/70">
            <p>Yayasan Cakrawala Garda Indonesia</p>

            <Link
              href="/donasi"
              className="block transition-colors hover:text-[#d8b76a]"
            >
              Salurkan Donasi
            </Link>
          </div>
        </div>
      </div>

      {/* COPYRIGHT */}
      <div className="border-t border-white/10">
        <div className="container flex flex-col justify-between gap-3 py-6 text-xs text-white/50 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Yayasan Cakrawala Garda Indonesia.
          </p>

          <p>
            Bersama Membangun Kepedulian dan Perubahan.
          </p>
        </div>
      </div>
    </footer>
  );
}
