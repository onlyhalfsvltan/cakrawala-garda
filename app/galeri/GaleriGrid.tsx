"use client";

import { useEffect, useRef, useState } from "react";

type GalleryItem = {
  id: string;
  title: string;
  category: string;
  description: string | null;
  image_url: string;
  created_at: string;
};

export default function GaleriGrid({
  items,
}: {
  items: GalleryItem[];
}) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
      prefersReducedMotion ||
      !("IntersectionObserver" in window)
    ) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -50px 0px",
      }
    );

    observer.observe(grid);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={gridRef}
      className="grid w-full min-w-0 grid-cols-1 gap-7 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3 lg:gap-9"
    >
      {items.map((item, index) => (
        <article
          key={item.id}
          style={{
            transitionDelay: isVisible
              ? `${(index % 9) * 150}ms`
              : "0ms",
          }}
          className={`group w-full min-w-0 overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm transition-[opacity,transform,box-shadow] duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:shadow-2xl motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none ${
            isVisible
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-14 scale-[0.97] opacity-0"
          }`}
        >
          {/* IMAGE */}
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#e9eee8]">
            <img
              src={item.image_url}
              alt={item.title}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1500ms] ease-out group-hover:scale-110 motion-reduce:transition-none"
            />

            {/* IMAGE OVERLAY */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />

            {/* CATEGORY BADGE */}
            <div className="absolute bottom-4 left-4">
              <span className="inline-block rounded-full border border-white/30 bg-[#153f32]/90 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-lg backdrop-blur-sm transition-all duration-500 group-hover:-translate-y-1 group-hover:bg-[#205744] sm:text-sm">
                {item.category}
              </span>
            </div>
          </div>

          {/* CONTENT */}
          <div className="p-6 sm:p-7">
            <h2 className="text-xl font-bold leading-snug text-[#153f32] transition-colors duration-300 group-hover:text-[#b4934d] sm:text-2xl">
              {item.title}
            </h2>

            {item.description?.trim() && (
              <p className="mt-4 line-clamp-4 text-base leading-8 text-[#6b756f] sm:text-[17px]">
                {item.description}
              </p>
            )}

            <div className="mt-6 flex items-center gap-2">
              <span className="h-1 w-10 rounded-full bg-[#d8b76a] transition-all duration-500 group-hover:w-16" />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}