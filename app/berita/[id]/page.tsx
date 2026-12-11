
import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ArticleDateTime from "./article-datetime";

type Props = {
  params: Promise<{ id: string }>;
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

async function getArticle(id: string): Promise<Article | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("articles")
    .select(`
      id,
      title,
      category,
      date,
      excerpt,
      content,
      content_1,
      content_2,
      image_url,
      image_url_2,
      image_url_3,
      published_at,
      updated_at
    `)
    .eq("id", id)
    .eq("status", "Dipublikasikan")
    .maybeSingle();

  if (error) {
    console.error("Gagal mengambil detail berita:", error.message);
    return null;
  }

  return data as Article | null;
}

// Tanggal artikel merupakan DATE (YYYY-MM-DD).
// Tanggal kalender harus tetap sama di seluruh zona waktu.
function formatDate(date: string) {
  if (!date) return "Tanggal belum tersedia";

  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) {
    return "Tanggal tidak valid";
  }

  const parsed = new Date(Date.UTC(year, month - 1, day, 12));

  if (Number.isNaN(parsed.getTime())) {
    return "Tanggal tidak valid";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  await connection();

  const { id } = await params;
  const article = await getArticle(id);

  return {
    title: article
      ? `${article.title} | Cakrawala Garda Indonesia`
      : "Berita Tidak Ditemukan",
    description:
      article?.excerpt ?? "Berita Cakrawala Garda Indonesia.",
    openGraph: {
      title: article?.title ?? "Berita Cakrawala Garda Indonesia",
      description:
        article?.excerpt ?? "Berita Cakrawala Garda Indonesia.",
      images: article?.image_url
        ? [{ url: article.image_url }]
        : [],
      type: "article",
    },
  };
}

export default async function DetailBeritaPage({ params }: Props) {
  await connection();

  const { id } = await params;
  const article = await getArticle(id);

  if (!article) {
    notFound();
  }

  return (
    <main className="min-h-screen overflow-hidden bg-white">

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#153f32] py-16 text-white sm:py-20 lg:py-24">

        {/* Dekorasi background */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-48 -left-32 h-[500px] w-[500px] rounded-full border border-white/10" />

        <div className="container relative z-10">
          <Link
            href="/berita"
            className="mb-10 inline-flex items-center gap-3 text-base font-semibold text-white/75 transition-all duration-300 hover:gap-5 hover:text-[#d8b76a]"
          >
            <span
              aria-hidden="true"
              className="text-xl transition-transform duration-300 group-hover:-translate-x-1"
            >
              ←
            </span>
            Kembali ke Berita
          </Link>

          <div className="max-w-5xl animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <span className="inline-block rounded-full border border-[#d8b76a]/30 bg-white/10 px-5 py-2.5 text-sm font-bold uppercase tracking-widest text-[#d8b76a]">
              {article.category}
            </span>

            <h1 className="mt-7 text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl lg:text-6xl lg:leading-[1.15]">
              {article.title}
            </h1>

            <div className="mt-9 flex flex-col gap-3 border-t border-white/15 pt-7 text-sm leading-7 text-white/70 sm:text-base">

              {/* TANGGAL ARTIKEL */}
              <p>
                <span className="font-semibold text-white/90">
                  Tanggal artikel:
                </span>{" "}
                {formatDate(article.date)}
              </p>

              {/* WAKTU PUBLIKASI */}
              <ArticleDateTime
                date={article.published_at}
                label="Dipublikasikan:"
              />

              {/* WAKTU PEMBARUAN */}
              {article.updated_at && (
                <ArticleDateTime
                  date={article.updated_at}
                  label="Terakhir diperbarui:"
                />
              )}

            </div>
          </div>
        </div>
      </section>

      {/* ISI ARTIKEL */}
      <section className="py-14 sm:py-20 lg:py-24">
        <div className="container">
          <article className="mx-auto max-w-4xl">

            {/* 1. FOTO UTAMA */}
            {article.image_url && (
              <div className="group mb-12 overflow-hidden rounded-2xl bg-gray-100 shadow-lg animate-in fade-in zoom-in-95 duration-1000">
                <img
                  src={article.image_url}
                  alt={article.title}
                  fetchPriority="high"
                  className="max-h-[650px] w-full object-cover transition-transform duration-[1500ms] ease-out group-hover:scale-[1.035] motion-reduce:transition-none"
                />
              </div>
            )}

            {/* 2. RINGKASAN BERITA */}
            {article.excerpt?.trim() && (
              <div className="mb-12 animate-in fade-in slide-in-from-bottom-6 duration-1000">
                <div className="rounded-r-2xl border-l-[5px] border-[#d8b76a] bg-[#f7f7f2] px-6 py-7 shadow-sm sm:px-9 sm:py-9">
                  <p className="text-lg font-semibold leading-9 text-[#34443b] sm:text-xl sm:leading-10">
                    {article.excerpt}
                  </p>
                </div>
              </div>
            )}

            {/* 3. ISI BERITA UTAMA */}
            {article.content?.trim() && (
              <div className="animate-in fade-in slide-in-from-bottom-6 duration-1000 whitespace-pre-line break-words text-[17px] leading-[2.1] text-gray-700 sm:text-lg sm:leading-[2.15] lg:text-[19px]">
                {article.content}
              </div>
            )}

            {/* 4. FOTO TAMBAHAN */}
            {article.image_url_2 && (
              <div className="group my-14 overflow-hidden rounded-2xl bg-gray-100 shadow-md animate-in fade-in slide-in-from-bottom-8 duration-1000">
                <img
                  src={article.image_url_2}
                  alt={`${article.title} - Foto tambahan`}
                  loading="lazy"
                  className="max-h-[600px] w-full object-cover transition-transform duration-[1500ms] ease-out group-hover:scale-[1.035] motion-reduce:transition-none"
                />
              </div>
            )}

            {/* 5. ISI BERITA 1 */}
            {article.content_1?.trim() && (
              <div className="animate-in fade-in slide-in-from-bottom-6 duration-1000 whitespace-pre-line break-words text-[17px] leading-[2.1] text-gray-700 sm:text-lg sm:leading-[2.15] lg:text-[19px]">
                {article.content_1}
              </div>
            )}

            {/* 6. FOTO TAMBAHAN 1 */}
            {article.image_url_3 && (
              <div className="group my-14 overflow-hidden rounded-2xl bg-gray-100 shadow-md animate-in fade-in slide-in-from-bottom-8 duration-1000">
                <img
                  src={article.image_url_3}
                  alt={`${article.title} - Foto tambahan 1`}
                  loading="lazy"
                  className="max-h-[600px] w-full object-cover transition-transform duration-[1500ms] ease-out group-hover:scale-[1.035] motion-reduce:transition-none"
                />
              </div>
            )}

            {/* 7. ISI BERITA 2 */}
            {article.content_2?.trim() && (
              <div className="animate-in fade-in slide-in-from-bottom-6 duration-1000 whitespace-pre-line break-words text-[17px] leading-[2.1] text-gray-700 sm:text-lg sm:leading-[2.15] lg:text-[19px]">
                {article.content_2}
              </div>
            )}

            {/* 8. TOMBOL KEMBALI */}
            <div className="mt-16 border-t border-gray-200 pt-9">
              <Link
                href="/berita"
                className="group mb-10 inline-flex items-center gap-3 text-base font-semibold text-[#153f32] transition-all duration-300 hover:gap-5 hover:text-[#b4934d]"
              >
                <span
                  aria-hidden="true"
                  className="text-xl transition-transform duration-300 group-hover:-translate-x-1"
                >
                  ←
                </span>
                Kembali ke Semua Berita
              </Link>
            </div>

          </article>
        </div>
      </section>
    </main>
  );
}
