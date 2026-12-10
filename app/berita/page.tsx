import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import BeritaList from "./berita-list";

export const metadata: Metadata = {
  title: "Kabar Yayasan | Cakrawala Garda Indonesia",
  description:
    "Cerita dan perkembangan program Yayasan Cakrawala Garda Indonesia di bidang sosial, kemanusiaan, pendidikan, dan pemberdayaan.",
};

type NewsArticle = {
  id: string;
  title: string;
  category: string;
  date: string;
  excerpt: string | null;
  image_url: string | null;
  published_at: string | null;
};

export default function BeritaPage() {
  return (
    <main>
      {/* HERO */}
      <section className="bg-[#153f32] px-5 py-20 text-white sm:px-6 sm:py-24 lg:py-28">
        <div className="container">
          <p className="mb-5 text-base font-bold uppercase tracking-[3px] text-[#d8b76a] sm:text-lg">
            Kabar Yayasan
          </p>

          <h1 className="max-w-4xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Cerita dan Perkembangan
            <span className="mt-1 block text-[#d8b76a]">
              Cakrawala Garda Indonesia
            </span>
          </h1>

          <p className="mt-8 max-w-3xl text-lg leading-8 text-white/80 sm:text-xl sm:leading-9">
            Baca kisah dari berbagai program kami di bidang sosial,
            kemanusiaan, pendidikan, dan pemberdayaan masyarakat.
          </p>

          <div
            aria-hidden="true"
            className="mt-9 h-1 w-20 rounded-full bg-[#d8b76a]"
          />
        </div>
      </section>

      {/* DAFTAR ARTIKEL */}
      <section className="bg-white px-5 py-16 sm:px-6 sm:py-20 lg:py-24">
        <div className="container">
          <div className="mb-12 max-w-3xl sm:mb-14">
            <p className="mb-4 text-base font-bold uppercase tracking-[3px] text-[#b4934d] sm:text-lg">
              Dari Kegiatan Kami
            </p>

            <h2 className="text-3xl font-bold leading-tight text-[#153f32] sm:text-4xl lg:text-5xl">
              Kabar Terbaru
            </h2>

            <p className="mt-6 text-base leading-8 text-gray-600 sm:text-lg sm:leading-9">
              Dokumentasi dan cerita tentang program yang kami jalankan bersama
              masyarakat.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="py-16 text-center sm:py-20">
                <p className="text-base text-gray-500 sm:text-lg">
                  Memuat kabar...
                </p>
              </div>
            }
          >
            <BeritaContent />
          </Suspense>
        </div>
      </section>
    </main>
  );
}

async function BeritaContent() {
  await connection();

  const supabase = await createClient();

  const { data: articles, error } = await supabase
    .from("articles")
    .select("id, title, category, date, excerpt, image_url, published_at")
    .eq("status", "Dipublikasikan")
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Gagal mengambil berita:", error.message);

    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center sm:py-14">
        <p className="text-lg font-semibold text-red-700 sm:text-xl">
          Kabar belum dapat dimuat.
        </p>

        <p className="mt-3 text-base leading-7 text-red-600 sm:text-lg">
          Silakan coba kembali beberapa saat lagi.
        </p>
      </div>
    );
  }

  const news: NewsArticle[] = (articles ?? []).map((article) => ({
    id: article.id,
    title: article.title,
    category: article.category,
    date: article.date,
    excerpt: article.excerpt,
    image_url: article.image_url,
    published_at: article.published_at,
  }));

  return <BeritaList articles={news} />;
}