
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import AgendaLocalDateTime from "../AgendaLocalDateTime";
import AgendaRegistrationForm from "../../components/agenda/AgendaRegistrationForm";
import MemberAgendaRegistrationForm from "../../components/agenda/MemberAgendaRegistrationForm";
import UmkmRegistrationForm from "../../components/agenda/UmkmRegistrationForm";
\

type Agenda = {
  id: string;
  title: string;
  category: string;
  description: string;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  location: string | null;
  image_url: string | null;
  quota: number | null;
  status: string;
};
\

type Props = {
  params: Promise<{ id: string }>;
};
\

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  await connection();
\

  const { id } = await params;
  const supabase = await createClient();
\

  const { data } = await supabase
    .from("agendas")
    .select("title, description")
    .eq("id", id)
    .eq("status", "Dipublikasikan")
    .maybeSingle();
\

  return {
    title: data
      ? `${data.title} | Agenda Cakrawala Garda`
      : "Detail Agenda | Cakrawala Garda",
    description:
      data?.description ??
      "Informasi agenda Yayasan Cakrawala Garda Indonesia.",
  };
}
\

export default async function AgendaDetailPage({
  params,
}: Props) {
  await connection();
\

  const { id } = await params;
  const supabase = await createClient();
\

  const { data, error } = await supabase
    .from("agendas")
    .select(
      "id, title, category, description, event_date, start_time, end_time, location, image_url, quota, status"
    )
    .eq("id", id)
    .eq("status", "Dipublikasikan")
    .maybeSingle();
\

  if (error) {
    console.error("Gagal mengambil detail agenda:", error);
  }
\

  if (!data) {
    notFound();
  }
\

  const agenda = data as Agenda;
  const category = agenda.category.trim().toLowerCase();
\

  // Agenda yang wajib diikuti oleh anggota terdaftar.
  const isMemberAgenda =
    category === "sosial dan kemasyarakatan" ||
    category === "relawan dan tanggap bencana";
\

  // Agenda UMKM.
  const isUmkmAgenda =
    category === "pemberdayaan dan pendampingan umkm";
\

  // Agenda pendidikan, pelatihan kerja, seminar, dan pelatihan umum.
  const isGeneralRegistrationAgenda =
    category === "pendidikan dan pelatihan kerja" ||
    category.includes("seminar") ||
    category.includes("pelatihan");
\

  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      {/* HERO */}
      <section className="bg-[#102f26] px-5 py-14 text-white sm:px-6 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/agenda"
            className="mb-9 inline-flex items-center gap-2 text-base !text-white transition hover:!text-[#d8b76a] focus:!text-white active:!text-white sm:mb-12 sm:text-lg"
          >
            <ArrowLeft size={20} />
            Kembali ke Agenda
          </Link>
\

          <div>
            <span className="inline-block rounded-full bg-[#d8b76a] px-5 py-2.5 text-sm font-semibold text-[#102f26] sm:text-base">
              {agenda.category}
            </span>
\

            <h1 className="mt-6 max-w-4xl text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl xl:text-6xl">
              {agenda.title}
            </h1>
\

            <div className="mt-8 flex flex-wrap gap-x-7 gap-y-4 text-base text-white/80 sm:text-lg">
              <span className="flex items-center gap-2.5">
                <CalendarDays
                  size={21}
                  className="shrink-0 text-[#d8b76a]"
                />
                <AgendaLocalDateTime
                  date={agenda.event_date}
                  startTime={agenda.start_time}
                  endTime={agenda.end_time}
                  showTime={false}
                />
              </span>
\

              {(agenda.start_time || agenda.end_time) && (
                <span className="flex items-center gap-2.5">
                  <Clock3
                    size={21}
                    className="shrink-0 text-[#d8b76a]"
                  />
                  <AgendaLocalDateTime
                    date={agenda.event_date}
                    startTime={agenda.start_time}
                    endTime={agenda.end_time}
                    showDate={false}
                  />
                </span>
              )}
            </div>
          </div>
        </div>
      </section>
\

      {/* DETAIL AGENDA */}
      <section className="px-5 py-14 sm:px-6 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_340px] lg:gap-12">
          <article>
            {agenda.image_url && (
              <div className="mb-10 overflow-hidden rounded-2xl bg-white shadow-sm sm:mb-12">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={agenda.image_url}
                  alt={agenda.title}
                  className="h-auto max-h-[650px] w-full object-contain"
                />
              </div>
            )}
\

            <div className="rounded-2xl border border-[#e7eae3] bg-white p-6 shadow-sm sm:p-9 lg:p-10">
              <h2 className="text-2xl font-bold text-[#153f32] sm:text-3xl">
                Tentang Agenda
              </h2>
\

              <div className="mt-6 whitespace-pre-line text-base leading-8 text-[#66736a] sm:text-lg sm:leading-9">
                {agenda.description}
              </div>
            </div>
\

            {/* FORM PENDAFTARAN SESUAI KATEGORI */}
            <div className="mt-9 sm:mt-12">
              {isMemberAgenda ? (
                <MemberAgendaRegistrationForm
                  agendaId={agenda.id}
                />
              ) : isUmkmAgenda ? (
                <UmkmRegistrationForm
                  agendaId={agenda.id}
                />
              ) : isGeneralRegistrationAgenda ? (
                <AgendaRegistrationForm
                  agendaId={agenda.id}
                />
              ) : (
                <AgendaRegistrationForm
                  agendaId={agenda.id}
                />
              )}
            </div>
          </article>
\

          {/* INFORMASI AGENDA */}
          <aside className="rounded-2xl border border-[#e7eae3] bg-white p-6 shadow-sm sm:p-8 lg:sticky lg:top-24">
            <h2 className="text-xl font-bold text-[#153f32] sm:text-2xl">
              Informasi Agenda
            </h2>
\

            <div className="mt-8 space-y-7">
              <div className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#edf3ef] text-[#153f32]">
                  <CalendarDays size={22} />
                </div>
\

                <div className="min-w-0">
                  <p className="text-sm text-[#929b94] sm:text-base">
                    Tanggal
                  </p>
                  <p className="mt-1.5 text-base font-semibold leading-relaxed text-[#34433a] sm:text-lg">
                    <AgendaLocalDateTime
                      date={agenda.event_date}
                      startTime={agenda.start_time}
                      endTime={agenda.end_time}
                      showTime={false}
                    />
                  </p>
                </div>
              </div>
\

              {(agenda.start_time || agenda.end_time) && (
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#edf3ef] text-[#153f32]">
                    <Clock3 size={22} />
                  </div>
\

                  <div className="min-w-0">
                    <p className="text-sm text-[#929b94] sm:text-base">
                      Waktu
                    </p>
                    <p className="mt-1.5 text-base font-semibold leading-relaxed text-[#34433a] sm:text-lg">
                      <AgendaLocalDateTime
                        date={agenda.event_date}
                        startTime={agenda.start_time}
                        endTime={agenda.end_time}
                        showDate={false}
                      />
                    </p>
                  </div>
                </div>
              )}
\

              {agenda.location && (
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#edf3ef] text-[#153f32]">
                    <MapPin size={22} />
                  </div>
\

                  <div className="min-w-0">
                    <p className="text-sm text-[#929b94] sm:text-base">
                      Lokasi
                    </p>
                    <p className="mt-1.5 text-base font-semibold leading-relaxed text-[#34433a] sm:text-lg">
                      {agenda.location}
                    </p>
                  </div>
                </div>
              )}
\

              {agenda.quota !== null && (
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#edf3ef] text-[#153f32]">
                    <Users size={22} />
                  </div>
\

                  <div className="min-w-0">
                    <p className="text-sm text-[#929b94] sm:text-base">
                      Kuota Peserta
                    </p>
                    <p className="mt-1.5 text-base font-semibold text-[#34433a] sm:text-lg">
                      {agenda.quota} peserta
                    </p>
                  </div>
                </div>
              )}
            </div>
\

            <div className="mt-9 border-t border-[#edf0e9] pt-7">
              <Link
                href="/agenda"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-4 text-base font-semibold !text-white transition hover:bg-[#102f26] hover:!text-white focus:!text-white active:!text-white sm:text-lg"
              >
                <ArrowLeft size={19} />
                Kembali ke Agenda
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}