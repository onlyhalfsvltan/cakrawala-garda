
import Image from "next/image";

const contact = {
  maps: "https://maps.app.goo.gl/84cjJtZT1C54YKG49",
  email: "yayasancakrawalaa@gmail.com",
  phone: "62881025326521",
  instagram: "",
  facebook: "",
};

function MapPinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7A2 2 0 0 1 22 16.92Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="18" cy="6" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2H7.3V13h2.8v8h3.4Z" />
    </svg>
  );
}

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

        {/* INFORMASI KONTAK */}
        <div className="min-w-0">
          <h3 className="mb-5 text-sm font-bold text-[#d8b76a]">
            Informasi Kontak
          </h3>

          <div className="space-y-4 break-words text-sm leading-7 text-white/70">

            {/* GOOGLE MAPS */}
            <a
              href={contact.maps}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-3 transition-colors hover:text-[#d8b76a]"
            >
              <span className="mt-1 shrink-0 text-[#d8b76a]">
                <MapPinIcon />
              </span>
              <span>
                <span className="block font-semibold text-white">
                  Lokasi
                </span>
                <span>Lihat Lokasi di Google Maps ↗</span>
              </span>
            </a>

            {/* EMAIL */}
            <a
              href={`mailto:${contact.email}`}
              className="group flex items-start gap-3 transition-colors hover:text-[#d8b76a]"
            >
              <span className="mt-1 shrink-0 text-[#d8b76a]">
                <MailIcon />
              </span>
              <span>
                <span className="block font-semibold text-white">
                  Email
                </span>
                <span>{contact.email}</span>
              </span>
            </a>

            {/* TELEPON DAN WHATSAPP */}
            <div className="flex items-start gap-3">
              <span className="mt-1 shrink-0 text-[#d8b76a]">
                <PhoneIcon />
              </span>

              <span className="min-w-0">
                <span className="block font-semibold text-white">
                  Telepon / WhatsApp
                </span>

                <span className="block">
                  {`0${contact.phone.slice(2, 13)}`}
                </span>

                <span className="mt-1 flex flex-wrap gap-x-3">
                  <a
                    href={`tel:+${contact.phone}`}
                    className="transition-colors hover:text-[#d8b76a]"
                  >
                    Hubungi
                  </a>

                  <a
                    href={`https://wa.me/${contact.phone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#d8b76a]"
                  >
                    WhatsApp ↗
                  </a>
                </span>
              </span>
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

          <div className="mt-5 flex flex-wrap gap-3">

            {/* INSTAGRAM */}
            <a
              href={contact.instagram || undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Yayasan Cakrawala Garda Indonesia"
              onClick={
                !contact.instagram
                  ? (event) => event.preventDefault()
                  : undefined
              }
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 text-white/70 transition-all duration-200 hover:border-[#d8b76a] hover:bg-[#d8b76a] hover:text-[#102f26]"
            >
              <InstagramIcon />
            </a>

            {/* FACEBOOK */}
            <a
              href={contact.facebook || undefined}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook Yayasan Cakrawala Garda Indonesia"
              onClick={
                !contact.facebook
                  ? (event) => event.preventDefault()
                  : undefined
              }
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 text-white/70 transition-all duration-200 hover:border-[#d8b76a] hover:bg-[#d8b76a] hover:text-[#102f26]"
            >
              <FacebookIcon />
            </a>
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
