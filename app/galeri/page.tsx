
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import GaleriGrid from "./GaleriGrid";

export const metadata: Metadata = {
  title: "Galeri | Cakrawala Garda Indonesia",
  description:
    "Galeri dokumentasi kegiatan Yayasan Cakrawala Garda Indonesia.",
};

type GalleryItem = {
  id: string;
  title: string;
  category: string;
  description: string | null;
  image_url: string;
  created_at: string;
};

export default function GaleriPage() {
  return (
    <main className="flex-1 overflow-hidden">

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#153f32] py-20 text-white sm:py-24 lg:py-28">
        {/* Dekorasi background */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-48 -left-32 h-[500px] w-[500px] rounded-full border border-white/10" />

        <div className="container relative z-10">
          <p className="mb-6 text-sm font-bold uppercase tracking-[3px] text-[#d8b76a] sm:text-base animate-in fade-in slide-in-from-bottom-4 duration-700">
            Dokumentasi Perjalanan Yayasan Cakrawala Garda Indonesia
          </p>

          <h1 className="max-w-4xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl animate-in fade-in slide-in-from-bottom-6 duration-1000">
            Setiap Momen,
            <span className="mt-2 block text-[#d8b76a]">
              Menyimpan Cerita
            </span>
          </h1>

          <p className="mt-8 max-w-2xl text-lg leading-9 text-white/75 sm:text-xl sm:leading-10 animate-in fade-in slide-in-from-bottom-8 duration-[1200ms]">
            Melihat lebih dekat perjalanan, kebersamaan, dan
            berbagai aksi nyata Yayasan Cakrawala Garda Indonesia
            melalui dokumentasi kegiatan.
          </p>

          <div className="mt-9 h-1 w-20 rounded-full bg-[#d8b76a] animate-in fade-in zoom-in duration-1000" />
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="container">
          <div className="max-w-3xl animate-in fade-in slide-in-from-bottom-6 duration-1000">
            <p className="text-sm font-bold uppercase tracking-[3px] text-[#b18b3e] sm:text-base">
              Galeri Kegiatan
            </p>

            <h2 className="mt-5 text-3xl font-bold leading-tight text-[#153f32] sm:text-4xl lg:text-5xl">
              Dokumentasi Perjalanan Kami
            </h2>

            <p className="mt-6 text-base leading-9 text-[#6b756f] sm:text-lg sm:leading-10">
              Kumpulan dokumentasi yang menggambarkan berbagai
              kegiatan sosial, kemanusiaan, pendidikan, dan
              pemberdayaan masyarakat.
            </p>

            <div className="mt-7 h-1 w-16 rounded-full bg-[#d8b76a]" />
          </div>
        </div>
      </section>

      {/* GALLERY GRID */}
      <section className="bg-[#f7f7f2] py-16 sm:py-20 lg:py-24">
        <div className="container">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-[#e5e8e2] bg-white px-6 py-20 text-center shadow-sm animate-pulse">
                <div className="mb-6 text-6xl">📷</div>

                <h3 className="text-2xl font-bold text-[#153f32]">
                  Memuat Galeri...
                </h3>

                <p className="mt-4 text-base leading-8 text-[#6b756f] sm:text-lg">
                  Mohon tunggu sebentar, kami sedang menyiapkan
                  dokumentasi kegiatan.
                </p>

                <div className="mx-auto mt-7 h-1.5 w-32 overflow-hidden rounded-full bg-gray-200">
                  <div className="h-full w-1/2 animate-pulse rounded-full bg-[#d8b76a]" />
                </div>
              </div>
            }
          >
            <GaleriContent />
          </Suspense>
        </div>
      </section>
    </main>
  );
}

async function GaleriContent() {
  await connection();

  const supabase = await createClient();

  const { data: gallery, error } = await supabase
    .from("galleries")
    .select("id, title, category, description, image_url, created_at")
    .eq("status", "Dipublikasikan")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Gagal mengambil data galeri:", error.message);

    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-14 text-center animate-in fade-in slide-in-from-bottom-6 duration-700">
        <div className="mb-5 text-5xl">⚠️</div>

        <h3 className="text-xl font-bold text-red-700 sm:text-2xl">
          Galeri belum dapat dimuat.
        </h3>

        <p className="mt-3 text-base leading-8 text-red-600">
          Silakan coba kembali beberapa saat lagi.
        </p>
      </div>
    );
  }

  const items: GalleryItem[] = gallery ?? [];

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-[#e5e8e2] bg-white px-6 py-20 text-center shadow-sm animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <div className="mb-6 text-6xl">📷</div>

        <h3 className="text-2xl font-bold text-[#153f32] sm:text-3xl">
          Belum Ada Dokumentasi
        </h3>

        <p className="mx-auto mt-5 max-w-lg text-base leading-9 text-[#6b756f] sm:text-lg">
          Dokumentasi kegiatan belum tersedia. Nantikan
          foto-foto kegiatan terbaru dari Cakrawala Garda
          Indonesia.
        </p>
      </div>
    );
  }

  return <GaleriGrid items={items} />;
}
