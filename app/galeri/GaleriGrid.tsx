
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

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(grid);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={gridRef}
      className="grid w-full min-w-0 grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3"
    >
      {items.map((item, index) => (
        <article
          key={item.id}
          style={{
            transitionDelay: isVisible
              ? `${(index % 6) * 120}ms`
              : "0ms",
          }}
          className={`group w-full min-w-0 overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm transition-all duration-700 ease-out hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-10 opacity-0"
          }`}
        >
          {/* IMAGE */}
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#e9eee8]">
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
