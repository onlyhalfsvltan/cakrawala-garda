
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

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
    <main className="flex-1">
      {/* HERO */}
      <section className="bg-[#153f32] py-24 text-white">
        <div className="container">
          <p className="mb-5 text-sm font-bold uppercase tracking-[3px] text-[#d8b76a]">
            Dokumentasi Perjalanan Yayasan Cakrawala Garda Indonesia
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Setiap Momen,
            <span className="block text-[#d8b76a]">
              Menyimpan Cerita
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
            Melihat lebih dekat perjalanan, kebersamaan, dan
            berbagai aksi nyata Yayasan Cakrawala Garda Indonesia
            melalui dokumentasi kegiatan.
          </p>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="bg-white py-16">
        <div className="container">
          <p className="text-sm font-bold uppercase tracking-[3px] text-[#b18b3e]">
            Galeri Kegiatan
          </p>

          <h2 className="mt-4 text-3xl font-bold text-[#153f32] sm:text-4xl">
            Dokumentasi Perjalanan Kami
          </h2>

          <p className="mt-5 max-w-2xl leading-8 text-[#6b756f]">
            Kumpulan dokumentasi yang menggambarkan berbagai
            kegiatan sosial, kemanusiaan, pendidikan, dan
            pemberdayaan masyarakat.
          </p>
        </div>
      </section>

      {/* GALLERY GRID */}
      <section className="bg-[#f7f7f2] py-20">
        <div className="container">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-[#e5e8e2] bg-white px-6 py-16 text-center">
                <div className="mb-5 text-5xl">📷</div>
                <h3 className="text-xl font-bold text-[#153f32]">
                  Memuat Galeri...
                </h3>
                <p className="mt-3 text-sm text-[#6b756f]">
                  Mohon tunggu sebentar.
                </p>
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
  // Menunggu request pengguna sebelum mengakses data dinamis.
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
      <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
        <h3 className="font-bold text-red-700">
          Galeri belum dapat dimuat.
        </h3>

        <p className="mt-2 text-sm text-red-600">
          Silakan coba kembali beberapa saat lagi.
        </p>
      </div>
    );
  }

  const items: GalleryItem[] = gallery ?? [];

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-[#e5e8e2] bg-white px-6 py-16 text-center">
        <div className="mb-5 text-5xl">📷</div>

        <h3 className="text-xl font-bold text-[#153f32]">
          Belum Ada Dokumentasi
        </h3>

        <p className="mx-auto mt-3 max-w-md leading-7 text-[#6b756f]">
          Dokumentasi kegiatan belum tersedia. Nantikan
          foto-foto kegiatan terbaru dari Cakrawala Garda
          Indonesia.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <article
          key={item.id}
          className="group overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
        >
          {/* IMAGE */}
          <div className="relative aspect-[4/3] min-h-[260px] overflow-hidden bg-[#e9eee8] sm:min-h-[280px]">
            <img
              src={item.image_url}
              alt={item.title}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>

          {/* CONTENT */}
          <div className="p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#b18b3e]">
              {item.category}
            </p>

            <h3 className="mt-3 text-lg font-bold leading-snug text-[#153f32]">
              {item.title}
            </h3>

            {item.description && (
              <p className="mt-3 line-clamp-3 text-sm leading-7 text-[#6b756f]">
                {item.description}
              </p>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
