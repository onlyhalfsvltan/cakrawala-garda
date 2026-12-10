import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import GaleriGrid from "./GaleriGrid";

export const metadata: Metadata = {
  title: "Galeri | Cakrawala Garda Indonesia",
  description:
    "Foto kegiatan Cakrawala Garda Indonesia di bidang sosial, kemanusiaan, pendidikan, dan pemberdayaan.",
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
    <main className="flex-1">
      {/* HERO */}
      <section className="bg-[#153f32] py-20 text-white sm:py-24 lg:py-28">
        <div className="container">
          <p className="mb-5 animate-in fade-in slide-in-from-bottom-4 text-xs font-bold uppercase tracking-[3px] text-[#d8b76a] duration-700 sm:text-sm">
            Galeri Kegiatan
          </p>

          <h1 className="max-w-3xl animate-in fade-in slide-in-from-bottom-6 text-4xl font-bold leading-tight duration-1000 sm:text-5xl lg:text-6xl">
            Cerita dari
            <span className="block text-[#d8b76a]">Lapangan</span>
          </h1>

          <p className="mt-7 max-w-2xl animate-in fade-in slide-in-from-bottom-8 text-lg leading-8 text-white/75 duration-[1200ms] sm:text-xl sm:leading-9">
            Foto-foto dari kegiatan yang kami jalankan bersama warga, relawan,
            dan mitra.
          </p>

          <div className="mt-9 h-1 w-20 animate-in fade-in zoom-in rounded-full bg-[#d8b76a] duration-1000" />
        </div>
      </section>

      {/* PENGANTAR */}
      <section className="bg-white py-16 sm:py-20 lg:py-24">
        <div className="container">
          <div className="max-w-3xl animate-in fade-in slide-in-from-bottom-6 duration-1000">
            <p className="text-sm font-bold uppercase tracking-[3px] text-[#b18b3e] sm:text-base">
              Kegiatan Kami
            </p>

            <h2 className="mt-5 text-3xl font-bold leading-tight text-[#153f32] sm:text-4xl lg:text-5xl">
              Sekilas dari Berbagai Program
            </h2>

            <p className="mt-6 text-base leading-9 text-[#6b756f] sm:text-lg sm:leading-10">
              Lihat momen dari program sosial, kemanusiaan, pendidikan, dan
              pemberdayaan masyarakat.
            </p>

            <div className="mt-7 h-1 w-16 rounded-full bg-[#d8b76a]" />
          </div>
        </div>
      </section>

      {/* GALERI */}
      <section className="bg-[#f7f7f2] py-16 sm:py-20 lg:py-24">
        <div className="container">
          <Suspense
            fallback={
              <div className="animate-pulse rounded-2xl border border-[#e5e8e2] bg-white px-6 py-20 text-center shadow-sm">
                <div className="mb-6 text-6xl" aria-hidden="true">
                  📷
                </div>

                <h3 className="text-2xl font-bold text-[#153f32]">
                  Memuat galeri...
                </h3>

                <p className="mt-4 text-base leading-8 text-[#6b756f] sm:text-lg">
                  Sebentar, foto sedang disiapkan.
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
      <div className="animate-in fade-in slide-in-from-bottom-6 rounded-2xl border border-red-200 bg-red-50 px-6 py-14 text-center duration-700">
        <div className="mb-5 text-5xl" aria-hidden="true">
          ⚠️
        </div>

        <h3 className="text-xl font-bold text-red-700 sm:text-2xl">
          Galeri belum dapat dimuat.
        </h3>

        <p className="mt-3 text-base leading-8 text-red-600">
          Silakan coba lagi beberapa saat nanti.
        </p>
      </div>
    );
  }

  const items: GalleryItem[] = gallery ?? [];

  if (items.length === 0) {
    return (
      <div className="animate-in fade-in slide-in-from-bottom-8 rounded-2xl border border-[#e5e8e2] bg-white px-6 py-20 text-center shadow-sm duration-1000">
        <div className="mb-6 text-6xl" aria-hidden="true">
          📷
        </div>

        <h3 className="text-2xl font-bold text-[#153f32] sm:text-3xl">
          Belum Ada Foto
        </h3>

        <p className="mx-auto mt-5 max-w-lg text-base leading-9 text-[#6b756f] sm:text-lg">
          Foto belum tersedia. Silakan mampir lagi nanti untuk melihat
          dokumentasi terbaru.
        </p>
      </div>
    );
  }

  return <GaleriGrid items={items} />;
}