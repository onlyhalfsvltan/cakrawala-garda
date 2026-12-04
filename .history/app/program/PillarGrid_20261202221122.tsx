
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
  const [isMounted, setIsMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setIsMounted(true);
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const grid = gridRef.current;

    if (!grid || !isMounted) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.05,
      }
    );

    observer.observe(grid);

    return () => observer.disconnect();
  }, [isMounted]);

  return (
    <div
      ref={gridRef}
      className="mt-16 grid gap-7 md:grid-cols-2"
    >
      {pillars.map((pillar, index) => (
        <article
          key={pillar.number}
          style={{
            transitionDelay: isVisible
              ? `${index * 180}ms`
              : "0ms",
          }}
          className={`group rounded-2xl border border-[#e5e8e2] bg-white p-8 transition-all duration-700 ease-out hover:-translate-y-1 hover:border-[#d8b76a] hover:shadow-xl sm:p-10 motion-reduce:transition-none ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-10 opacity-0"
          }`}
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
