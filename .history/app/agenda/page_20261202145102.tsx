
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Image as ImageIcon,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Agenda | Yayasan Cakrawala Garda Indonesia",
  description:
    "Informasi agenda, seminar, pelatihan, dan kegiatan Yayasan Cakrawala Garda Indonesia.",
};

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

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(time: string | null) {
  return time ? time.slice(0, 5).replace(":", ".") : "";
}

export default function AgendaPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      {/* HERO */}
      <section className="bg-[#153f32] py-24 text-white">
        <div className="container">
          <p className="mb-5 text-sm font-bold uppercase tracking-[3px] text-[#d8b76a]">
            Halaman Agenda
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Agenda dan Kegiatan
            <span className="block text-[#d8b76a]">
              Cakrawala Garda Indonesia
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
            Temukan berbagai agenda, seminar, pelatihan, dan kegiatan
            Yayasan Cakrawala Garda Indonesia sebagai bagian dari
            komitmen kami dalam memberikan manfaat nyata bagi masyarakat.
          </p>
        </div>
      </section>

      {/* DAFTAR AGENDA */}
      <section className="px-5 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <p className="text-xs font-bold tracking-[0.2em] text-[#b18e42]">
              INFORMASI TERBARU
            </p>

            <h2 className="mt-2 text-3xl font-bold text-[#153f32]">
              Agenda Yayasan
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#737e75]">
              Ikuti informasi kegiatan dan program yang akan maupun sedang
              diselenggarakan oleh yayasan.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="rounded-2xl border border-[#e5e9e1] bg-white px-6 py-20 text-center">
                <CalendarDays
                  size={42}
                  className="mx-auto text-[#b7c0b8]"
                />

                <h3 className="mt-5 text-lg font-bold text-[#153f32]">
                  Memuat Agenda...
                </h3>

                <p className="mt-2 text-sm text-[#7b857e]">
                  Mohon tunggu sebentar.
                </p>
              </div>
            }
          >
            <AgendaContent />
          </Suspense>
        </div>
      </section>
    </main>
  );
}

async function AgendaContent() {
  // Menunggu request pengguna sebelum mengakses data Supabase.
  await connection();

  const supabase = await createClient();

  const { data: agendas, error } = await supabase
    .from("agendas")
    .select(
      "id, title, category, description, event_date, start_time, end_time, location, image_url, quota, status"
    )
    .eq("status", "Dipublikasikan")
    .order("event_date", { ascending: true });

  if (error) {
    console.error("Gagal mengambil agenda publik:", error);

    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
        <h3 className="font-bold text-red-700">
          Agenda belum dapat dimuat.
        </h3>

        <p className="mt-2 text-sm text-red-600">
          Silakan coba kembali beberapa saat lagi.
        </p>
      </div>
    );
  }

  const agendaList = (agendas ?? []) as Agenda[];

  return (
    <>
      {/* JUMLAH AGENDA */}
      <div className="mb-7 flex items-center gap-2 text-sm text-[#6b756f]">
        <CalendarDays size={17} className="text-[#153f32]" />
        {agendaList.length} agenda tersedia
      </div>

      {/* KONDISI KOSONG */}
      {agendaList.length === 0 ? (
        <div className="rounded-2xl border border-[#e5e9e1] bg-white px-6 py-20 text-center">
          <CalendarDays
            size={42}
            className="mx-auto text-[#b7c0b8]"
          />

          <h3 className="mt-5 text-lg font-bold text-[#153f32]">
            Belum Ada Agenda
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#7b857e]">
            Saat ini belum ada agenda yang dipublikasikan. Silakan
            kunjungi halaman ini kembali untuk mendapatkan informasi
            terbaru.
          </p>
        </div>
      ) : (
        /* GRID AGENDA */
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {agendaList.map((agenda) => (
            <Link
              key={agenda.id}
              href={`/agenda/${agenda.id}`}
              className="group block overflow-hidden rounded-2xl border border-[#e7eae3] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              {/* POSTER */}
              <div className="relative aspect-[16/10] overflow-hidden bg-[#edf0e9]">
                {agenda.image_url ? (
                  <img
                    src={agenda.image_url}
                    alt={agenda.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#aab4aa]">
                    <ImageIcon size={42} />
                  </div>
                )}

                <span className="absolute left-4 top-4 rounded-full bg-[#153f32] px-3 py-1.5 text-[10px] font-semibold text-white shadow">
                  {agenda.category}
                </span>
              </div>

              {/* INFORMASI AGENDA */}
              <div className="p-5 sm:p-6">
                <div className="mb-3 flex items-center gap-2 text-xs font-medium text-[#9a7a36]">
                  <CalendarDays size={15} />
                  {formatDate(agenda.event_date)}
                </div>

                <h3 className="line-clamp-2 text-lg font-bold leading-snug text-[#153f32] transition group-hover:text-[#a17e36]">
                  {agenda.title}
                </h3>

                <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#778178]">
                  {agenda.description}
                </p>

                <div className="mt-5 space-y-2 border-t border-[#edf0e9] pt-4 text-xs text-[#737e75]">
                  {(agenda.start_time || agenda.end_time) && (
                    <div className="flex items-center gap-2">
                      <Clock3
                        size={15}
                        className="shrink-0 text-[#153f32]"
                      />

                      <span>
                        {formatTime(agenda.start_time)}
                        {agenda.end_time
                          ? ` - ${formatTime(agenda.end_time)} WIB`
                          : " WIB"}
                      </span>
                    </div>
                  )}

                  {agenda.location && (
                    <div className="flex items-center gap-2">
                      <MapPin
                        size={15}
                        className="shrink-0 text-[#153f32]"
                      />

                      <span>{agenda.location}</span>
                    </div>
                  )}
                </div>

                <p className="mt-5 text-sm font-semibold text-[#153f32]">
                  Lihat Detail Agenda →
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
