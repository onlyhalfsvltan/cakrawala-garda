
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import BeritaList from "./berita-list";

export const metadata: Metadata = {
  title: "Berita | Cakrawala Garda Indonesia",
  description:
    "Informasi, berita, dan perkembangan kegiatan Yayasan Cakrawala Garda Indonesia.",
};

type Article = {
  id: string;
  title: string;
  category: string;
  date: string;
  excerpt: string | null;
  content: string;
  content_1: string | null;
  content_2: string | null;
  image_url: string | null;
  image_url_2: string | null;
  image_url_3: string | null;
  published_at: string | null;
  updated_at: string | null;
};

export default function BeritaPage() {
  return (
    <main>
      {/* HERO */}
      <section className="bg-[#153f32] py-24 text-white">
        <div className="container">
          <p className="mb-5 text-sm font-bold uppercase tracking-[3px] text-[#d8b76a]">
            Informasi dan Publikasi
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
            Berita dan Informasi
            <span className="block text-[#d8b76a]">
              Cakrawala Garda Indonesia
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
            Ikuti berbagai informasi, cerita, dan perkembangan kegiatan
            Yayasan Cakrawala Garda Indonesia dalam mewujudkan kepedulian
            serta memberikan manfaat nyata bagi masyarakat.
          </p>
        </div>
      </section>

      {/* DAFTAR BERITA */}
      <section className="bg-white py-20">
        <div className="container">
          <div className="mb-12 max-w-2xl">
            <p className="mb-3 text-sm font-bold uppercase tracking-[3px] text-[#b4934d]">
              Kabar Terkini
            </p>

            <h2 className="text-3xl font-bold text-[#153f32] sm:text-4xl">
              Berita dan Cerita Kami
            </h2>

            <p className="mt-5 leading-8 text-gray-600">
              Berbagai informasi dan dokumentasi perjalanan kami dalam
              menjalankan program sosial, kemanusiaan, pendidikan,
              serta pemberdayaan masyarakat.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="py-16 text-center">
                <p className="text-gray-500">
                  Memuat berita...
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
    .select(
      "id, title, category, date, excerpt, image_url, published_at"
    )
    .eq("status", "Dipublikasikan")
    .order("published_at", { ascending: false });

  if (error) {
    console.error("Gagal mengambil berita:", error.message);

    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
        <p className="font-semibold text-red-700">
          Berita belum dapat dimuat.
        </p>

        <p className="mt-2 text-sm text-red-600">
          Silakan coba kembali beberapa saat lagi.
        </p>
      </div>
    );
  }

  const news: Article[] = (articles ?? []).map((article) => ({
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
