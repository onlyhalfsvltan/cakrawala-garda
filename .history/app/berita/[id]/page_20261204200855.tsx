
import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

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

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(date: string | null) {
  if (!date) return "Tidak tersedia";

  return (
    new Date(date).toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }) + " WIB"
  );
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
    <main className="min-h-screen bg-white">
      {/* HERO */}
      <section className="bg-[#153f32] py-16 text-white sm:py-20">
        <div className="container">
          <Link
            href="/berita"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-white/75 transition hover:text-[#d8b76a]"
          >
            <span aria-hidden="true">←</span>
            Kembali ke Berita
          </Link>

          <div className="max-w-4xl">
            <span className="inline-block rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#d8b76a]">
              {article.category}
            </span>

            <h1 className="mt-6 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              {article.title}
            </h1>

            <div className="mt-7 space-y-2 text-sm text-white/65">
              <p>
                Tanggal artikel: {formatDate(article.date)}
              </p>

              <p>
                Dipublikasikan: {formatDateTime(article.published_at)}
              </p>

              {article.updated_at && (
                <p>
                  Terakhir diperbarui:{" "}
                  {formatDateTime(article.updated_at)}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ISI ARTIKEL */}
      <section className="py-14 sm:py-20">
        <div className="container">
          <article className="mx-auto max-w-4xl">

            {/* 1. FOTO UTAMA */}
            {article.image_url && (
              <div className="mb-10 overflow-hidden rounded-2xl bg-gray-100">
                <img
                  src={article.image_url}
                  alt={article.title}
                  className="max-h-[600px] w-full object-cover"
                  fetchPriority="high"
                />
              </div>
            )}

            {/* 2. RINGKASAN BERITA */}
            {article.excerpt?.trim() && (
              <p className="mb-8 border-l-4 border-[#d8b76a] bg-gray-50 px-6 py-5 text-lg font-medium leading-8 text-gray-700">
                {article.excerpt}
              </p>
            )}

            {/* 3. ISI BERITA UTAMA */}
            {article.content?.trim() && (
              <div className="whitespace-pre-line break-words text-base leading-8 text-gray-700">
                {article.content}
              </div>
            )}

            {/* 4. FOTO TAMBAHAN */}
            {article.image_url_2 && (
              <div className="my-10 overflow-hidden rounded-2xl bg-gray-100">
                <img
                  src={article.image_url_2}
                  alt={`${article.title} - Foto tambahan`}
                  loading="lazy"
                  className="max-h-[550px] w-full object-cover"
                />
              </div>
            )}

            {/* 5. ISI BERITA 1 */}
            {article.content_1?.trim() && (
              <div className="whitespace-pre-line break-words text-base leading-8 text-gray-700">
                {article.content_1}
              </div>
            )}

            {/* 6. FOTO TAMBAHAN 1 */}
            {article.image_url_3 && (
              <div className="my-10 overflow-hidden rounded-2xl bg-gray-100">
                <img
                  src={article.image_url_3}
                  alt={`${article.title} - Foto tambahan 1`}
                  loading="lazy"
                  className="max-h-[550px] w-full object-cover"
                />
              </div>
            )}

            {/* 7. ISI BERITA 2 */}
            {article.content_2?.trim() && (
              <div className="whitespace-pre-line break-words text-base leading-8 text-gray-700">
                {article.content_2}
              </div>
            )}

            {/* 8. TOMBOL KEMBALI */}
            <div className="mt-14 border-t border-gray-200 pt-8">
              <Link
                href="/berita"
                className="inline-flex items-center gap-2 rounded-lg bg-[#153f32] px-6 py-3 text-sm font-semibold !text-white transition hover:bg-[#205744]"
              >
                <span aria-hidden="true">←</span>
                Kembali ke Semua Berita
              </Link>
            </div>

          </article>
        </div>
      </section>
    </main>
  );
}
