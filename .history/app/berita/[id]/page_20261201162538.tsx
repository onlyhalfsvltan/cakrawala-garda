
import type { Metadata } from "next";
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
  excerpt: string;
  content: string;
  image_url: string | null;
  published_at: string | null;
  updated_at: string | null;
};

async function getArticle(id: string): Promise<Article | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("articles")
    .select(
      "id, title, category, date, excerpt, content, image_url, published_at, updated_at"
    )
    .eq("id", id)
    .eq("status", "Dipublikasikan")
    .maybeSingle();

  if (error) {
    console.error("Gagal mengambil detail berita:", error.message);
    return null;
  }

  return data;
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
  const { id } = await params;
  const article = await getArticle(id);

  return {
    title: article
      ? `${article.title} | Cakrawala Garda Indonesia`
      : "Berita Tidak Ditemukan",
    description: article?.excerpt ?? "Berita Cakrawala Garda Indonesia.",
  };
}

export default async function DetailBeritaPage({ params }: Props) {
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
            ← Kembali ke Berita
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
                  Terakhir diperbarui: {formatDateTime(article.updated_at)}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section className="py-14 sm:py-20">
        <div className="container">
          <article className="mx-auto max-w-4xl">
            {article.image_url && (
              <div className="mb-10 overflow-hidden rounded-2xl">
                <img
                  src={article.image_url}
                  alt={article.title}
                  className="max-h-[550px] w-full object-cover"
                />
              </div>
            )}

            <p className="mb-8 border-l-4 border-[#d8b76a] bg-gray-50 px-6 py-5 text-lg font-medium leading-8 text-gray-700">
              {article.excerpt}
            </p>

            <div className="whitespace-pre-line text-base leading-8 text-gray-700">
              {article.content}
            </div>

            <div className="mt-14 border-t border-gray-200 pt-8">
              <Link
                href="/berita"
                className="inline-flex items-center gap-2 rounded-lg bg-[#153f32] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#205744]"
              >
                ← Kembali ke Semua Berita
              </Link>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
