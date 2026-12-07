
"use client";

import { useEffect, useRef, useState } from "react";

type Pillar = {
  number: string;
  title: string;
  description: string;
  focus: string[];
};

export default function PillarGrid({
  pillars,
}: {
  pillars: Pillar[];
}) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const grid = gridRef.current;

    if (!grid) return;

    // Jika pengguna memilih mengurangi animasi.
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setIsVisible(true);
      return;
    }

    // Fallback jika browser tidak mendukung IntersectionObserver.
    if (!("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];

        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -60px 0px",
      }
    );

    observer.observe(grid);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={gridRef}
      className="mt-12 grid gap-6 sm:mt-16 sm:gap-7 md:grid-cols-2"
    >
      {pillars.map((pillar, index) => (
        <article
          key={pillar.number}
          className={`
            group relative overflow-hidden rounded-2xl
            border border-[#e5e8e2] bg-white
            p-7 shadow-sm
            transition-all duration-300 ease-out
            hover:-translate-y-2 hover:border-[#d8b76a]
            hover:shadow-[0_20px_45px_rgba(21,63,50,0.10)]
            sm:p-9 lg:p-10
            ${
              isVisible
                ? "translate-y-0 scale-100 opacity-100 blur-0"
                : "translate-y-10 scale-[0.97] opacity-0 blur-[2px]"
            }
            motion-reduce:translate-y-0
            motion-reduce:scale-100
            motion-reduce:opacity-100
            motion-reduce:blur-0
            motion-reduce:transition-none
          `}
          style={{
            transitionDuration: "900ms",
            transitionDelay: isVisible
              ? `${index * 150}ms`
              : "0ms",
            transitionTimingFunction:
              "cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {/* DECORATIVE BACKGROUND */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#f7f7f2] opacity-0 transition-all duration-700 group-hover:scale-150 group-hover:opacity-100" />

          <div className="relative">
            {/* NUMBER */}
            <div className="flex items-center justify-between">
              <span className="text-5xl font-bold tracking-tight text-[#d8b76a] sm:text-6xl">
                {pillar.number}
              </span>

              <div className="h-1 w-14 rounded-full bg-[#d8b76a] transition-all duration-500 group-hover:w-24" />
            </div>

            {/* TITLE */}
            <h3 className="mt-7 text-2xl font-bold leading-snug text-[#153f32] sm:mt-8 sm:text-3xl">
              {pillar.title}
            </h3>

            {/* DESCRIPTION */}
            <p className="mt-5 text-base leading-8 text-[#6b756f] sm:text-lg sm:leading-9">
              {pillar.description}
            </p>

            {/* FOCUS */}
            <div className="mt-8 border-t border-[#e5e8e2] pt-6 sm:mt-9 sm:pt-7">
              <p className="mb-5 text-sm font-bold uppercase tracking-[2px] text-[#b18b3e] sm:text-base">
                Ruang Lingkup
              </p>

              <ul className="space-y-4">
                {pillar.focus.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-base leading-7 text-[#526159] sm:gap-4 sm:text-lg sm:leading-8"
                  >
                    <span className="mt-1 shrink-0 text-base text-[#b18b3e] sm:text-lg">
                      ●
                    </span>

                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
