
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

type Article = {
  id: string;
  title: string;
  category: string;
  date: string;
  excerpt: string | null;
  image_url: string | null;
  published_at: string | null;
};

type Props = {
  articles: Article[];
};

// Tanggal artikel adalah DATE (YYYY-MM-DD), bukan timestamp.
// Gunakan UTC agar tanggal tidak bergeser mengikuti zona waktu pengunjung.
function formatDate(date: string) {
  if (!date) return "Tanggal belum tersedia";

  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) return "Tanggal tidak valid";

  const parsed = new Date(Date.UTC(year, month - 1, day, 12));

  if (Number.isNaN(parsed.getTime())) return "Tanggal tidak valid";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

// Timestamp publikasi mengikuti zona waktu perangkat pengunjung.
function formatDateTime(
  date: string | null,
  timeZone: string | null
) {
  if (!date) return "Waktu publikasi tidak tersedia";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Waktu publikasi tidak valid";
  }

  // Fallback WIB sebelum zona waktu browser terdeteksi.
  if (!timeZone) {
    return (
      new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(parsed) + " WIB"
    );
  }

  return new Intl.DateTimeFormat("id-ID", {
    timeZone,
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZoneName: "short",
  }).format(parsed);
}

export default function BeritaList({ articles }: Props) {
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<"terbaru" | "terlama">(
    "terbaru"
  );

  // Deteksi zona waktu otomatis dari browser.
  const [timeZone, setTimeZone] = useState<string | null>(null);

  useEffect(() => {
    const browserTimeZone =
      Intl.DateTimeFormat().resolvedOptions().timeZone;

    setTimeZone(browserTimeZone || "Asia/Jakarta");
  }, []);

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
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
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
          article.excerpt ?? "",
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
      <div className="mb-12 grid gap-5 md:grid-cols-[1fr_280px]">
        <div>
          <label
            htmlFor="search-berita"
            className="mb-3 block text-base font-bold text-[#153f32] sm:text-lg"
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
                className="h-6 w-6"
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
              className="w-full rounded-xl border border-gray-200 bg-white py-4 pl-12 pr-4 text-base text-gray-700 outline-none transition-all duration-300 placeholder:text-gray-400 focus:border-[#153f32] focus:ring-4 focus:ring-[#153f32]/10"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="sort-berita"
            className="mb-3 block text-base font-bold text-[#153f32] sm:text-lg"
          >
            Urutkan Berita
          </label>

          <select
            id="sort-berita"
            value={sortOrder}
            onChange={(event) =>
              setSortOrder(event.target.value as "terbaru" | "terlama")
            }
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-4 text-base text-gray-700 outline-none transition-all duration-300 focus:border-[#153f32] focus:ring-4 focus:ring-[#153f32]/10"
          >
            <option value="terbaru">Tanggal Publikasi Terbaru</option>
            <option value="terlama">Tanggal Publikasi Terlama</option>
          </select>
        </div>
      </div>

      {/* INFORMASI HASIL */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-base text-gray-500 sm:text-lg">
          Menampilkan{" "}
          <span className="font-bold text-[#153f32]">
            {filteredArticles.length}
          </span>{" "}
          dari {articles.length} berita
        </p>

        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="text-base font-bold text-[#153f32] transition-colors duration-300 hover:text-[#b4934d]"
          >
            Hapus pencarian
          </button>
        )}
      </div>

      {/* DAFTAR BERITA */}
      {filteredArticles.length === 0 ? (
        <div className="animate-in fade-in slide-in-from-bottom-6 duration-700 rounded-2xl border border-gray-200 bg-gray-50 px-6 py-20 text-center">
          <div className="mb-6 text-6xl">🔎</div>

          <h3 className="text-2xl font-bold text-[#153f32] sm:text-3xl">
            Berita Tidak Ditemukan
          </h3>

          <p className="mx-auto mt-4 max-w-lg text-base leading-8 text-gray-500 sm:text-lg">
            {search
              ? `Tidak ditemukan berita yang sesuai dengan pencarian "${search}". Coba gunakan kata kunci lainnya.`
              : "Belum ada berita yang dipublikasikan."}
          </p>

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-7 rounded-xl bg-[#153f32] px-7 py-3.5 text-base font-bold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#205744] hover:shadow-lg"
            >
              Tampilkan Semua Berita
            </button>
          )}
        </div>
      ) : (
        <div
          ref={gridRef}
          className="grid grid-cols-1 gap-7 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3 lg:gap-9"
        >
          {filteredArticles.map((item, index) => (
            <article
              key={item.id}
              style={{
                transitionDelay: isVisible
                  ? `${(index % 9) * 160}ms`
                  : "0ms",
              }}
              className={`group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-[opacity,transform,box-shadow] duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:shadow-2xl motion-reduce:transform-none motion-reduce:transition-none ${
                isVisible
                  ? "translate-y-0 scale-100 opacity-100"
                  : "translate-y-14 scale-[0.97] opacity-0"
              }`}
            >
              <Link
                href={`/berita/${item.id}`}
                className="block h-full"
                aria-label={`Baca berita ${item.title}`}
              >
                {/* GAMBAR BERITA */}
                <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110 motion-reduce:transition-none"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#153f32] transition-colors duration-500 group-hover:bg-[#205744]">
                      <span className="text-6xl transition-transform duration-700 group-hover:scale-110">
                        📰
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                </div>

                {/* KONTEN BERITA */}
                <div className="flex min-h-[360px] flex-col p-5 sm:min-h-[390px] sm:p-6 lg:p-7">
                  <div className="mb-5 flex flex-wrap items-center gap-3 text-sm">
                    <span className="rounded-full bg-[#153f32]/10 px-4 py-2 text-sm font-bold text-[#153f32] transition-colors duration-300 group-hover:bg-[#153f32] group-hover:text-white">
                      {item.category}
                    </span>

                    <span className="text-sm text-gray-400">
                      {formatDate(item.date)}
                    </span>
                  </div>

                  <h3 className="line-clamp-2 text-xl font-bold leading-snug text-[#153f32] transition-colors duration-300 group-hover:text-[#b4934d] sm:text-2xl">
                    {item.title}
                  </h3>

                  {item.excerpt?.trim() && (
                    <p className="mt-4 line-clamp-3 text-base leading-8 text-gray-600">
                      {item.excerpt}
                    </p>
                  )}

                  <div className="mt-auto pt-6">
                    <div className="border-t border-gray-100 pt-5">
                      <p className="text-sm font-medium text-gray-400">
                        Dipublikasikan
                      </p>

                      <p className="mt-2 text-sm font-semibold leading-6 text-gray-600">
                        {formatDateTime(item.published_at, timeZone)}
                      </p>
                    </div>

                    {/* BACA SELENGKAPNYA */}
                    <div className="mt-6 flex items-center justify-between">
                      <span className="inline-flex items-center gap-3 text-base font-bold text-[#153f32] transition-all duration-300 group-hover:gap-5 group-hover:text-[#b4934d]">
                        Baca Selengkapnya
                        <span className="text-xl transition-transform duration-300 group-hover:translate-x-2">
                          →
                        </span>
                      </span>
                    </div>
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
