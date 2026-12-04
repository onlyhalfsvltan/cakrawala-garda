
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
  Store,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import AgendaRegistrationForm from "../../components/agenda/AgendaRegistrationForm";
import MemberAgendaRegistrationForm from "../../components/agenda/MemberAgendaRegistrationForm";
import UmkmRegistrationForm from "../../components/agenda/UmkmRegistrationForm";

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

type Props = {
  params: Promise<{ id: string }>;
};

function formatDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(time: string | null) {
  return time ? `${time.slice(0, 5).replace(":", ".")} WIB` : "";
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("agendas")
    .select("title, description")
    .eq("id", id)
    .eq("status", "Dipublikasikan")
    .maybeSingle();

  return {
    title: data
      ? `${data.title} | Agenda Cakrawala Garda`
      : "Detail Agenda | Cakrawala Garda",
    description:
      data?.description ??
      "Informasi agenda Yayasan Cakrawala Garda Indonesia.",
  };
}

export default async function AgendaDetailPage({ params }: Props) {
  await connection();

  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("agendas")
    .select(
      "id, title, category, description, event_date, start_time, end_time, location, image_url, quota, status"
    )
    .eq("id", id)
    .eq("status", "Dipublikasikan")
    .maybeSingle();

  if (error) {
    console.error("Gagal mengambil detail agenda:", error);
  }

  if (!data) {
    notFound();
  }

  const agenda = data as Agenda;

  const isMemberAgenda =
    agenda.category === "Sosial dan Kemasyarakatan" ||
    agenda.category === "Relawan dan Tanggap Bencana";

  const isPusdiklatAgenda =
    agenda.category === "Pendidikan dan Pelatihan Kerja";

  const isUmkmAgenda =
    agenda.category === "Pemberdayaan dan Pendampingan UMKM";

  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      {/* HERO */}
      <section className="bg-[#102f26] px-5 py-12 text-white sm:py-16">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/agenda"
            className="mb-8 inline-flex items-center gap-2 text-sm !text-white transition hover:!text-white focus:!text-white active:!text-white"
          >
            <ArrowLeft size={17} />
            Kembali ke Agenda
          </Link>

          <div>
            <span className="inline-block rounded-full bg-[#d8b76a] px-4 py-2 text-xs font-semibold text-[#102f26]">
              {agenda.category}
            </span>

            <h1 className="mt-5 max-w-4xl text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              {agenda.title}
            </h1>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/70">
              <span className="flex items-center gap-2">
                <CalendarDays size={17} className="text-[#d8b76a]" />
                {formatDate(agenda.event_date)}
              </span>

              {agenda.start_time && (
                <span className="flex items-center gap-2">
                  <Clock3 size={17} className="text-[#d8b76a]" />
                  {formatTime(agenda.start_time)}
                  {agenda.end_time
                    ? ` - ${formatTime(agenda.end_time)}`
                    : ""}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* DETAIL AGENDA */}
      <section className="px-5 py-12 sm:py-16">
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_320px]">
          <article>
            {agenda.image_url && (
              <div className="mb-9 overflow-hidden rounded-2xl bg-white shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={agenda.image_url}
                  alt={agenda.title}
                  className="h-auto max-h-[600px] w-full object-contain"
                />
              </div>
            )}

            <div className="rounded-2xl border border-[#e7eae3] bg-white p-6 sm:p-8">
              <h2 className="text-xl font-bold text-[#153f32]">
                Tentang Agenda
              </h2>

              <div className="mt-5 whitespace-pre-line text-sm leading-8 text-[#66736a] sm:text-base">
                {agenda.description}
              </div>
            </div>

            {/* FORM PENDAFTARAN SESUAI KATEGORI */}
            <div className="mt-8">
              {isMemberAgenda ? (
                <MemberAgendaRegistrationForm agendaId={agenda.id} />
              ) : isPusdiklatAgenda ? (
                <AgendaRegistrationForm agendaId={agenda.id} />
              ) : isUmkmAgenda ? (
                <div className="rounded-2xl border border-[#e7eae3] bg-white p-6 shadow-sm sm:p-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#edf3ef] text-[#153f32]">
                    <Store size={24} />
                  </div>

                  <h3 className="mt-4 text-xl font-bold text-[#153f32]">
                    Pendaftaran Pelaku UMKM
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-[#66736a]">
                    Agenda ini ditujukan bagi para pelaku usaha mikro, kecil,
                    dan menengah. Formulir pendaftaran khusus UMKM sedang
                    dipersiapkan.
                  </p>
                </div>
              ) : (
                <AgendaRegistrationForm agendaId={agenda.id} />
              )}
            </div>
          </article>

          {/* INFORMASI AGENDA */}
          <aside className="rounded-2xl border border-[#e7eae3] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#153f32]">
              Informasi Agenda
            </h2>

            <div className="mt-6 space-y-6">
              <div className="flex gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf3ef] text-[#153f32]">
                  <CalendarDays size={19} />
                </div>
                <div>
                  <p className="text-xs text-[#929b94]">Tanggal</p>
                  <p className="mt-1 text-sm font-semibold text-[#34433a]">
                    {formatDate(agenda.event_date)}
                  </p>
                </div>
              </div>

              {(agenda.start_time || agenda.end_time) && (
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf3ef] text-[#153f32]">
                    <Clock3 size={19} />
                  </div>
                  <div>
                    <p className="text-xs text-[#929b94]">Waktu</p>
                    <p className="mt-1 text-sm font-semibold text-[#34433a]">
                      {formatTime(agenda.start_time)}
                      {agenda.end_time
                        ? ` - ${formatTime(agenda.end_time)}`
                        : ""}
                    </p>
                  </div>
                </div>
              )}

              {agenda.location && (
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf3ef] text-[#153f32]">
                    <MapPin size={19} />
                  </div>
                  <div>
                    <p className="text-xs text-[#929b94]">Lokasi</p>
                    <p className="mt-1 text-sm font-semibold text-[#34433a]">
                      {agenda.location}
                    </p>
                  </div>
                </div>
              )}

              {agenda.quota !== null && (
                <div className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf3ef] text-[#153f32]">
                    <Users size={19} />
                  </div>
                  <div>
                    <p className="text-xs text-[#929b94]">Kuota Peserta</p>
                    <p className="mt-1 text-sm font-semibold text-[#34433a]">
                      {agenda.quota} peserta
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 border-t border-[#edf0e9] pt-6">
              <Link
                href="/agenda"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102f26] hover:!text-white focus:!text-white active:!text-white"
              >
                <ArrowLeft size={16} />
                Kembali ke Agenda
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
