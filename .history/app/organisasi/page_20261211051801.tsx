import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Struktur Organisasi | Cakrawala Garda Indonesia",
  description:
    "Kenali pembina, pengawas, pimpinan, dan pengurus bidang Yayasan Cakrawala Garda Indonesia.",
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
    name: "Andre Ferdinand, S.Kom",
    position: "Ketua Bidang Kewirausahaan",
  },
  {
    name: "Sultan Fauzan Ashari, S.Kom",
    position: "IT Staff",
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

function MemberCard({ member }: { member: Member }) {
  return (
    <article className="group flex h-full min-w-0 flex-col items-center rounded-2xl border border-[#e5e8e2] bg-white p-6 text-center shadow-sm transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-[#d8b76a] hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none sm:p-7">
      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-[#d8b76a]/60 bg-[#153f32]/5 text-[#153f32] transition-colors duration-300 group-hover:bg-[#153f32] group-hover:text-white motion-reduce:transition-none">
        <ProfileIcon />
      </div>

      <span className="mt-5 rounded-full bg-[#153f32]/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#153f32] sm:text-sm">
        {member.position}
      </span>

      <h3 className="mt-4 break-words text-lg font-bold leading-snug text-[#153f32] sm:text-xl">
        {member.name}
      </h3>

      <div
        aria-hidden="true"
        className="mt-5 h-1 w-10 rounded-full bg-[#d8b76a] transition-[width] duration-300 group-hover:w-14 motion-reduce:transition-none"
      />
    </article>
  );
}

function SectionIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto mb-12 max-w-3xl text-center sm:mb-14">
      <p className="text-xs font-bold uppercase tracking-[3px] text-[#9b7735] sm:text-sm">
        {eyebrow}
      </p>

      <h2 className="mt-4 text-3xl font-bold leading-tight text-[#153f32] sm:text-4xl lg:text-5xl">
        {title}
      </h2>

      <p className="mt-5 text-base leading-8 text-[#6b756f] sm:text-lg">
        {description}
      </p>

      <div
        aria-hidden="true"
        className="mx-auto mt-6 h-1 w-16 rounded-full bg-[#d8b76a]"
      />
    </div>
  );
}

export default function OrganisasiPage() {
  return (
    <main className="min-h-screen">
      {/* HERO */}
      <section className="bg-[#153f32] py-20 text-white sm:py-24 lg:py-28">
        <div className="container">
          <p className="mb-5 text-xs font-bold uppercase tracking-[3px] text-[#d8b76a] sm:text-sm">
            Organisasi Kami
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Mengenal Pengurus
            <span className="block text-[#d8b76a]">
              Cakrawala Garda Indonesia
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
            Berkenalan dengan para pembina, pengawas, dan pengurus yang
            menjalankan kegiatan yayasan.
          </p>

          <div
            aria-hidden="true"
            className="mt-9 h-1 w-20 rounded-full bg-[#d8b76a]"
          />
        </div>
      </section>

      {/* SUSUNAN PENGURUS */}
      <section className="bg-[#f7f7f2] py-16 sm:py-20 lg:py-24">
        <div className="container">
          <SectionIntro
            eyebrow="Susunan Pengurus"
            title="Struktur Organisasi"
            description="Kenali orang-orang yang menjalankan peran di setiap bagian yayasan."
          />

          {/* PEMBINA */}
          <section aria-labelledby="pembina-heading" className="mb-16">
            <h3
              id="pembina-heading"
              className="mb-7 text-center text-xl font-bold text-[#153f32] sm:text-2xl"
            >
              DEWAN PEMBINA
            </h3>

            <div className="mx-auto grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
              {pembina.map((member) => (
                <MemberCard key={member.name} member={member} />
              ))}
            </div>
          </section>

          {/* PENGAWAS */}
          <section aria-labelledby="pengawas-heading" className="mb-16">
            <h3
              id="pengawas-heading"
              className="mb-7 text-center text-xl font-bold text-[#153f32] sm:text-2xl"
            >
              DEWAN PENGAWAS
            </h3>

            <div className="mx-auto grid max-w-md grid-cols-1 gap-6">
              {pengawas.map((member) => (
                <MemberCard key={member.name} member={member} />
              ))}
            </div>
          </section>

          {/* PIMPINAN */}
          <section aria-labelledby="pimpinan-heading" className="mb-16">
            <h3
              id="pimpinan-heading"
              className="mb-7 text-center text-xl font-bold text-[#153f32] sm:text-2xl"
            >
              PIMPINAN YAYASAN
            </h3>

            <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2">
              {pimpinan.map((member) => (
                <MemberCard key={member.name} member={member} />
              ))}
            </div>
          </section>

          {/* PENGURUS BIDANG DAN STAF */}
          <section aria-labelledby="bidang-heading">
            <h3
              id="bidang-heading"
              className="mb-7 text-center text-xl font-bold text-[#153f32] sm:text-2xl"
            >
              PENGURUS BIDANG dan STAFF
            </h3>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {bidang.map((member) => (
                <MemberCard key={member.name} member={member} />
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}