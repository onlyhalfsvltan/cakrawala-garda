
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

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

type Props = {
  articles: Article[];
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

export default function BeritaList({ articles }: Props) {
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<"terbaru" | "terlama">(
    "terbaru"
  );

  const gridRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(grid);

    return () => observer.disconnect();
  }, []);

  const filteredArticles = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("id-ID");

    return [...articles]
      .filter((article) => {
        if (!keyword) return true;

        return [
          article.title,
          article.category,
          article.excerpt,
        ].some((value) =>
          value.toLocaleLowerCase("id-ID").includes(keyword)
        );
      })
      .sort((a, b) => {
        const dateA = new Date(
          a.published_at ?? `${a.date}T00:00:00+07:00`
        ).getTime();

        const dateB = new Date(
          b.published_at ?? `${b.date}T00:00:00+07:00`
        ).getTime();

        return sortOrder === "terbaru"
          ? dateB - dateA
          : dateA - dateB;
      });
  }, [articles, search, sortOrder]);

  return (
    <>
      {/* PENCARIAN DAN PENGURUTAN */}
      <div className="mb-10 grid gap-4 md:grid-cols-[1fr_240px]">
        <div>
          <label
            htmlFor="search-berita"
            className="mb-2 block text-sm font-semibold text-[#153f32]"
          >
            Cari Artikel Berita
          </label>

          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </span>

            <input
              id="search-berita"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari judul, kategori, atau isi ringkasan..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-12 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="sort-berita"
            className="mb-2 block text-sm font-semibold text-[#153f32]"
          >
            Urutkan Berita
          </label>

          <select
            id="sort-berita"
            value={sortOrder}
            onChange={(event) =>
              setSortOrder(event.target.value as "terbaru" | "terlama")
            }
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm text-gray-700 outline-none transition focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
          >
            <option value="terbaru">Tanggal Publikasi Terbaru</option>
            <option value="terlama">Tanggal Publikasi Terlama</option>
          </select>
        </div>
      </div>

      {/* INFORMASI HASIL */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">
          Menampilkan{" "}
          <span className="font-semibold text-[#153f32]">
            {filteredArticles.length}
          </span>{" "}
          dari {articles.length} berita
        </p>

        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="text-sm font-semibold text-[#153f32] transition hover:text-[#b4934d]"
          >
            Hapus pencarian
          </button>
        )}
      </div>

      {/* DAFTAR BERITA */}
      {filteredArticles.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-gray-50 px-6 py-16 text-center">
          <div className="mb-5 text-5xl">🔎</div>

          <h3 className="text-xl font-bold text-[#153f32]">
            Berita Tidak Ditemukan
          </h3>

          <p className="mx-auto mt-3 max-w-md leading-7 text-gray-500">
            {search
              ? `Tidak ditemukan berita yang sesuai dengan pencarian "${search}". Coba gunakan kata kunci lainnya.`
              : "Belum ada berita yang dipublikasikan."}
          </p>

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-6 rounded-lg bg-[#153f32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#205744]"
            >
              Tampilkan Semua Berita
            </button>
          )}
        </div>
      ) : (
        <div
          ref={gridRef}
          className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredArticles.map((item, index) => (
            <article
              key={item.id}
              style={{
                transitionDelay: isVisible
                  ? `${(index % 6) * 120}ms`
                  : "0ms",
              }}
              className={`group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all duration-700 ease-out hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none ${
                isVisible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-10 opacity-0"
              }`}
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
    </>
  );
}
