
"use client";

import { useEffect, useRef } from "react";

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

  useEffect(() => {
    const grid = gridRef.current;

    if (!grid) return;

    const cards = Array.from(
      grid.querySelectorAll<HTMLElement>("[data-pillar-card]")
    );

    const showCards = () => {
      cards.forEach((card, index) => {
        if (
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          card.style.opacity = "1";
          card.style.transform = "translateY(0)";
          return;
        }

        if (typeof card.animate === "function") {
          card.animate(
            [
              {
                opacity: 0,
                transform: "translateY(32px)",
              },
              {
                opacity: 1,
                transform: "translateY(0)",
              },
            ],
            {
              duration: 750,
              delay: index * 180,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              fill: "forwards",
            }
          );
        } else {
          card.style.opacity = "1";
          card.style.transform = "translateY(0)";
        }
      });
    };

    // Jika pengguna memilih mengurangi animasi.
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      showCards();
      return;
    }

    // Fallback jika browser tidak mendukung IntersectionObserver.
    if (!("IntersectionObserver" in window)) {
      showCards();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const isIntersecting = entries.some(
          (entry) => entry.isIntersecting
        );

        if (isIntersecting) {
          showCards();
          observer.disconnect();
        }
      },
      {
        threshold: 0.01,
        rootMargin: "0px",
      }
    );

    observer.observe(grid);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={gridRef}
      className="mt-16 grid gap-7 md:grid-cols-2"
    >
      {pillars.map((pillar) => (
        <article
          key={pillar.number}
          data-pillar-card
          className="translate-y-8 rounded-2xl border border-[#e5e8e2] bg-white p-8 opacity-0 transition-colors duration-300 hover:-translate-y-1 hover:border-[#d8b76a] hover:shadow-xl sm:p-10 motion-reduce:translate-y-0 motion-reduce:opacity-100"
        >
          <div className="flex items-center justify-between">
            <span className="text-4xl font-bold text-[#d8b76a]">
              {pillar.number}
            </span>

            <div className="h-1 w-14 rounded-full bg-[#d8b76a] transition-all duration-300 group-hover:w-24" />
          </div>

          <h3 className="mt-8 text-2xl font-bold leading-snug text-[#153f32]">
            {pillar.title}
          </h3>

          <p className="mt-5 text-sm leading-8 text-[#6b756f]">
            {pillar.description}
          </p>

          <div className="mt-8 border-t border-[#e5e8e2] pt-6">
            <p className="mb-4 text-xs font-bold uppercase tracking-widest text-[#b18b3e]">
              Ruang Lingkup
            </p>

            <ul className="space-y-3">
              {pillar.focus.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-[#526159]"
                >
                  <span className="mt-1 text-[#b18b3e]">●</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      ))}
    </div>
  );
}
