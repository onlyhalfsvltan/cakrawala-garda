
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { CalendarDays } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import AgendaGrid from "./AgendaGrid";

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

export default function AgendaPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      {/* HERO */}
      <section className="bg-[#153f32] py-20 text-white sm:py-24 lg:py-28">
        <div className="container">
          <p className="mb-5 text-xs font-bold uppercase tracking-[3px] text-[#d8b76a] sm:text-sm">
            Halaman Agenda
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Agenda dan Kegiatan
            <span className="block text-[#d8b76a]">
              Cakrawala Garda Indonesia
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
            Temukan berbagai agenda, seminar, pelatihan, dan kegiatan
            Yayasan Cakrawala Garda Indonesia sebagai bagian dari
            komitmen kami dalam memberikan manfaat nyata bagi masyarakat.
          </p>
        </div>
      </section>

      {/* DAFTAR AGENDA */}
      <section className="px-5 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 sm:mb-12">
            <p className="text-xs font-bold tracking-[0.2em] text-[#b18e42] sm:text-sm">
              INFORMASI TERBARU
            </p>

            <h2 className="mt-3 text-3xl font-bold text-[#153f32] sm:text-4xl lg:text-5xl">
              Agenda Yayasan
            </h2>

            <p className="mt-4 max-w-xl text-lg leading-8 text-[#737e75] sm:text-xl sm:leading-9">
              Ikuti informasi kegiatan dan program yang akan maupun sedang
              diselenggarakan oleh yayasan.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="rounded-2xl border border-[#e5e9e1] bg-white px-6 py-20 text-center sm:py-24">
                <CalendarDays
                  size={50}
                  strokeWidth={1.5}
                  className="mx-auto text-[#b7c0b8]"
                />

                <h3 className="mt-6 text-xl font-bold text-[#153f32] sm:text-2xl">
                  Memuat Agenda...
                </h3>

                <p className="mt-3 text-base leading-7 text-[#7b857e] sm:text-lg">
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
      <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-14 text-center sm:py-16">
        <h3 className="text-xl font-bold text-red-700 sm:text-2xl">
          Agenda belum dapat dimuat.
        </h3>

        <p className="mt-3 text-base leading-7 text-red-600 sm:text-lg">
          Silakan coba kembali beberapa saat lagi.
        </p>
      </div>
    );
  }

  const agendaList = (agendas ?? []) as Agenda[];

  return (
    <>
      {/* JUMLAH AGENDA */}
      <div className="mb-8 flex items-center gap-3 text-base text-[#6b756f] sm:text-lg">
        <CalendarDays
          size={20}
          className="shrink-0 text-[#153f32]"
        />

        <span>
          <strong className="font-bold text-[#153f32]">
            {agendaList.length}
          </strong>{" "}
          agenda tersedia
        </span>
      </div>

      {/* KONDISI KOSONG */}
      {agendaList.length === 0 ? (
        <div className="rounded-2xl border border-[#e5e9e1] bg-white px-6 py-20 text-center sm:py-24">
          <CalendarDays
            size={50}
            strokeWidth={1.5}
            className="mx-auto text-[#b7c0b8]"
          />

          <h3 className="mt-6 text-xl font-bold text-[#153f32] sm:text-2xl">
            Belum Ada Agenda
          </h3>

          <p className="mx-auto mt-3 max-w-md text-base leading-8 text-[#7b857e] sm:text-lg sm:leading-9">
            Saat ini belum ada agenda yang dipublikasikan. Silakan
            kunjungi halaman ini kembali untuk mendapatkan informasi
            terbaru.
          </p>
        </div>
      ) : (
        /* GRID AGENDA */
        <AgendaGrid agendas={agendaList} />
      )}
    </>
  );
}
