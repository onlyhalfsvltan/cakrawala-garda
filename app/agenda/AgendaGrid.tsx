
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Image as ImageIcon,
} from "lucide-react";

type Agenda = {
  id: string;
  title: string;
  category: string;
  description: string;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  location: string | null;
  image_url: string | null;
};

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime(time: string | null) {
  return time ? time.slice(0, 5).replace(":", ".") : "";
}

export default function AgendaGrid({
  agendas,
}: {
  agendas: Agenda[];
}) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const grid = gridRef.current;

    if (!grid) return;

    // Dukungan untuk pengguna yang mengurangi animasi.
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
        rootMargin: "0px 0px -50px 0px",
      }
    );

    observer.observe(grid);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={gridRef}
      className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3"
    >
      {agendas.map((agenda, index) => (
        <Link
          key={agenda.id}
          href={`/agenda/${agenda.id}`}
          style={{
            transitionDuration: "850ms",
            transitionDelay: isVisible
              ? `${(index % 6) * 120}ms`
              : "0ms",
            transitionTimingFunction:
              "cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className={`
            group block overflow-hidden rounded-2xl
            border border-[#e7eae3] bg-white shadow-sm
            transition-all duration-300 ease-out
            hover:-translate-y-2 hover:border-[#d8b76a]
            hover:shadow-[0_20px_45px_rgba(21,63,50,0.12)]
            motion-reduce:translate-y-0
            motion-reduce:scale-100
            motion-reduce:opacity-100
            motion-reduce:blur-0
            motion-reduce:transition-none
            ${
              isVisible
                ? "translate-y-0 scale-100 opacity-100 blur-0"
                : "translate-y-10 scale-[0.97] opacity-0 blur-[2px]"
            }
          `}
        >
          {/* POSTER */}
          <div className="relative aspect-[16/10] overflow-hidden bg-[#edf0e9]">
            {agenda.image_url ? (
              <img
                src={agenda.image_url}
                alt={agenda.title}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[#aab4aa]">
                <ImageIcon size={48} strokeWidth={1.5} />
              </div>
            )}

            {/* CATEGORY */}
            <span className="absolute left-4 top-4 rounded-full bg-[#153f32] px-4 py-2 text-xs font-semibold text-white shadow-md sm:text-[13px]">
              {agenda.category}
            </span>
          </div>

          {/* INFORMASI AGENDA */}
          <div className="p-6 sm:p-7">
            {/* DATE */}
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-[#9a7a36] sm:text-[15px]">
              <CalendarDays
                size={18}
                className="shrink-0"
              />
              <span>{formatDate(agenda.event_date)}</span>
            </div>

            {/* TITLE */}
            <h3 className="line-clamp-2 text-xl font-bold leading-snug text-[#153f32] transition-colors duration-300 group-hover:text-[#a17e36] sm:text-2xl">
              {agenda.title}
            </h3>

            {/* DESCRIPTION */}
            <p className="mt-4 line-clamp-3 text-base leading-8 text-[#778178] sm:text-[17px] sm:leading-8">
              {agenda.description}
            </p>

            {/* TIME & LOCATION */}
            <div className="mt-6 space-y-3 border-t border-[#edf0e9] pt-5 text-sm leading-7 text-[#737e75] sm:text-[15px]">
              {(agenda.start_time || agenda.end_time) && (
                <div className="flex items-start gap-3">
                  <Clock3
                    size={18}
                    className="mt-1 shrink-0 text-[#153f32]"
                  />

                  <span>
                    {formatTime(agenda.start_time)}
                    {agenda.end_time
                      ? ` - ${formatTime(agenda.end_time)} WIB`
                      : " WIB"}
                  </span>
                </div>
              )}

              {agenda.location && (
                <div className="flex items-start gap-3">
                  <MapPin
                    size={18}
                    className="mt-1 shrink-0 text-[#153f32]"
                  />

                  <span>{agenda.location}</span>
                </div>
              )}
            </div>

            {/* DETAIL LINK */}
            <div className="mt-6 border-t border-[#edf0e9] pt-5">
              <p className="inline-flex items-center gap-2 text-base font-bold text-[#153f32] transition-all duration-300 group-hover:gap-3 group-hover:text-[#a17e36] sm:text-[17px]">
                Lihat Detail Agenda
                <span className="text-xl">→</span>
              </p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
