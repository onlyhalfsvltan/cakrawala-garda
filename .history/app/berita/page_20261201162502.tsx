
import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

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
  excerpt: string;
  image_url: string | null;
  published_at: string | null;
};

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(date: string | null) {
  if (!date) return "Waktu publikasi tidak tersedia";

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

export default async function BeritaPage() {
  const supabase = await createClient();

  const { data: articles, error } = await supabase
    .from("articles")
    .select(
      "id, title, category, date, excerpt, image_url, published_at"
    )
    .eq("status", "Dipublikasikan")
    .order("published_at", { ascending: false })
    .order("date", { ascending: false });

  const news: Article[] = articles ?? [];

  if (error) {
    console.error("Gagal mengambil berita:", error.message);
  }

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

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
              <p className="font-semibold text-red-700">
                Berita belum dapat dimuat.
              </p>
              <p className="mt-2 text-sm text-red-600">
                Silakan coba kembali beberapa saat lagi.
              </p>
            </div>
          ) : news.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-gray-50 px-6 py-16 text-center">
              <div className="mb-5 text-5xl">📰</div>
              <h3 className="text-xl font-bold text-[#153f32]">
                Belum Ada Berita
              </h3>
              <p className="mx-auto mt-3 max-w-md leading-7 text-gray-500">
                Belum ada berita yang dipublikasikan. Nantikan informasi
                dan cerita terbaru dari Cakrawala Garda Indonesia.
              </p>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {news.map((item) => (
                <article
                  key={item.id}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <Link
                    href={`/berita/${item.id}`}
                    className="block"
                    aria-label={`Baca berita ${item.title}`}
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#153f32]">
                          <span className="text-5xl">📰</span>
                        </div>
                      )}
                    </div>

                    <div className="p-6">
                      <div className="mb-4 flex flex-wrap items-center gap-3 text-xs">
                        <span className="rounded-full bg-[#153f32]/10 px-3 py-1.5 font-semibold text-[#153f32]">
                          {item.category}
                        </span>

                        <span className="text-gray-400">
                          {formatDate(item.date)}
                        </span>
                      </div>

                      <h3 className="line-clamp-2 text-xl font-bold leading-snug text-[#153f32] transition group-hover:text-[#b4934d]">
                        {item.title}
                      </h3>

                      <p className="mt-3 line-clamp-3 text-sm leading-7 text-gray-600">
                        {item.excerpt}
                      </p>

                      <div className="mt-5 border-t border-gray-100 pt-4">
                        <p className="text-xs text-gray-400">
                          Dipublikasikan
                        </p>

                        <p className="mt-1 text-xs font-medium text-gray-600">
                          {formatDateTime(item.published_at)}
                        </p>
                      </div>

                      <div className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#153f32]">
                        Baca Selengkapnya
                        <span className="transition group-hover:translate-x-1">
                          →
                        </span>
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
