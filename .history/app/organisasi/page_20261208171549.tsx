
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Organisasi | Cakrawala Garda Indonesia",
  description:
    "Struktur organisasi dan susunan pengurus Yayasan Cakrawala Garda Indonesia.",
};

type Member = {
  name: string;
  position: string;
};

const pembina: Member[] = [
  {
    name: "Dr. Ir. Ari Sukmono, D.Miss",
    position: "Pembina",
  },
  {
    name: "Wijayanto",
    position: "Pembina",
  },
];

const pengawas: Member[] = [
  {
    name: "Ir. Anto Bambang Tjipto Utomo",
    position: "Pengawas",
  },
];

const pimpinan: Member[] = [
  {
    name: "George Ardian Widyaningrat, S.PAK., MBA",
    position: "Ketua Umum",
  },
  {
    name: "Ir. Eko Dewo Yuwono",
    position: "Ketua",
  },
  {
    name: "Bayu Agung Aji Pamungkas, S.Hum",
    position: "Sekretaris",
  },
  {
    name: "Sri Sulasih",
    position: "Bendahara",
  },
];

const bidang: Member[] = [
  {
    name: "Ferdinand Beki Kabelen, SH",
    position: "Ketua Bidang Relawan",
  },
  {
    name: "Dina Martalaya, S.S",
    position: "Ketua Bidang Pusdiklat",
  },
  {
    name: "Andre Fersdinand, S.Kom",
    position: "Ketua Bidang Kewirausahaan",
  },
  {
    name: "Sultan Fauzan Ashari, S.Kom",
    position: "Staf IT",
  },
  {
    name: "Titin Supriatin",
    position: "Media",
  },
];

function ProfileIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-10 w-10"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
    </svg>
  );
}

function MemberCard({
  member,
  featured = false,
}: {
  member: Member;
  featured?: boolean;
}) {
  return (
    <article
      className={`group flex h-full flex-col items-center rounded-2xl border bg-white text-center shadow-sm transition-all duration-500 ease-out hover:-translate-y-2 hover:border-[#d8b76a] hover:shadow-xl ${
        featured
          ? "border-[#d8b76a] p-7 shadow-md sm:p-9"
          : "border-[#e5e8e2] p-6 sm:p-7"
      }`}
    >
      <div
        className={`flex items-center justify-center rounded-full border-2 border-[#d8b76a]/60 bg-[#153f32]/5 text-[#153f32] transition-all duration-500 group-hover:scale-110 group-hover:bg-[#153f32] group-hover:text-white ${
          featured ? "h-24 w-24" : "h-20 w-20"
        }`}
      >
        <ProfileIcon />
      </div>

      <span className="mt-5 rounded-full bg-[#d8b76a]/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#9b7735] sm:text-sm">
        {member.position}
      </span>

      <h3
        className={`mt-4 font-bold leading-snug text-[#153f32] transition-colors duration-300 group-hover:text-[#a98742] ${
          featured ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"
        }`}
      >
        {member.name}
      </h3>

      <div className="mt-5 h-1 w-10 rounded-full bg-[#d8b76a] transition-all duration-500 group-hover:w-16" />
    </article>
  );
}

function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <p className="text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
        {eyebrow}
      </p>

      <h2 className="mt-4 text-3xl font-bold leading-tight text-[#153f32] sm:text-4xl">
        {title}
      </h2>

      <p className="mt-5 text-base leading-8 text-[#6b756f] sm:text-lg">
        {description}
      </p>

      <div className="mx-auto mt-6 h-1 w-16 rounded-full bg-[#d8b76a]" />
    </div>
  );
}

function HierarchyConnector() {
  return (
    <div className="flex h-12 justify-center" aria-hidden="true">
      <div className="h-full w-0.5 bg-[#d8b76a]" />
    </div>
  );
}

export default function OrganisasiPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white">

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#153f32] py-20 text-white sm:py-24 lg:py-28">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-48 -left-32 h-[500px] w-[500px] rounded-full border border-white/10" />

        <div className="container relative z-10">
          <p className="text-sm font-bold uppercase tracking-[3px] text-[#d8b76a] sm:text-base">
            Yayasan Cakrawala Garda Indonesia
          </p>

          <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            Mengenal Struktur
            <span className="mt-2 block text-[#d8b76a]">
              Organisasi Kami
            </span>
          </h1>

          <p className="mt-8 max-w-2xl text-lg leading-9 text-white/75 sm:text-xl sm:leading-10">
            Bersama individu yang memiliki semangat, dedikasi,
            dan kepedulian, kami bergerak untuk membangun
            masyarakat Indonesia yang lebih baik.
          </p>

          <div className="mt-9 h-1 w-20 rounded-full bg-[#d8b76a]" />
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="bg-white py-16 sm:py-20">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
              Tentang Kepengurusan
            </p>

            <h2 className="mt-5 text-3xl font-bold leading-tight text-[#153f32] sm:text-4xl">
              Bersatu dalam Satu Tujuan
            </h2>

            <p className="mt-6 text-base leading-9 text-[#6b756f] sm:text-lg">
              Struktur organisasi Yayasan Cakrawala Garda
              Indonesia terdiri dari unsur pembina, pengawas,
              pimpinan, serta pengurus bidang yang bekerja sama
              menjalankan visi dan misi yayasan.
            </p>
          </div>
        </div>
      </section>

      {/* STRUKTUR ORGANISASI */}
      <section className="bg-[#f7f7f2] py-16 sm:py-20 lg:py-24">
        <div className="container">

          <SectionTitle
            eyebrow="Susunan Pengurus"
            title="Struktur Organisasi"
            description="Mengenal jajaran pengurus Yayasan Cakrawala Garda Indonesia."
          />

          {/* PEMBINA */}
          <div className="mb-14">
            <h3 className="mb-7 text-center text-xl font-bold text-[#153f32] sm:text-2xl">
              Dewan Pembina
            </h3>

            <div className="mx-auto grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
              {pembina.map((member) => (
                <MemberCard key={member.name} member={member} />
              ))}
            </div>
          </div>

          {/* PENGAWAS */}
          <div className="mb-16">
            <h3 className="mb-7 text-center text-xl font-bold text-[#153f32] sm:text-2xl">
              Dewan Pengawas
            </h3>

            <div className="mx-auto grid max-w-md grid-cols-1 gap-6">
              {pengawas.map((member) => (
                <MemberCard key={member.name} member={member} />
              ))}
            </div>
          </div>

          {/* JAJARAN PIMPINAN */}
          <div className="mx-auto max-w-xl">
            <h3 className="mb-9 text-center text-xl font-bold text-[#153f32] sm:text-2xl">
              Jajaran Pimpinan
            </h3>

            <div className="flex flex-col items-stretch">
              {pimpinan.map((member, index) => (
                <div key={member.name} className="flex flex-col">
                  <MemberCard
                    member={member}
                    featured={index === 0}
                  />

                  {index !== pimpinan.length - 1 && (
                    <HierarchyConnector />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* PENGURUS BIDANG */}
          <div className="mt-20">
            <h3 className="mb-4 text-center text-xl font-bold text-[#153f32] sm:text-2xl">
              Pengurus Bidang dan Staf
            </h3>

            <p className="mx-auto mb-9 max-w-2xl text-center text-base leading-8 text-[#6b756f]">
              Pelaksana bidang dan staf yang mendukung kegiatan
              serta operasional yayasan.
            </p>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {bidang.map((member) => (
                <MemberCard key={member.name} member={member} />
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* PENUTUP */}
      <section className="bg-[#153f32] py-16 text-center text-white sm:py-20">
        <div className="container">
          <p className="text-sm font-bold uppercase tracking-[3px] text-[#d8b76a]">
            Cakrawala Garda Indonesia
          </p>

          <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl">
            Bersama Membangun Indonesia Lebih Bercahaya
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-white/70 sm:text-lg">
            Berdiri atas gerakan hati nurani. Menghadirkan
            kepedulian melalui kolaborasi dan aksi nyata.
          </p>
        </div>
      </section>

    </main>
  );
}
