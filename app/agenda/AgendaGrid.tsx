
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

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.1,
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
            transitionDelay: isVisible ? `${(index % 6) * 120}ms` : "0ms",
          }}
          className={`group block overflow-hidden rounded-2xl border border-[#e7eae3] bg-white transition-all duration-700 ease-out hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-10 opacity-0"
          }`}
        >
          {/* POSTER */}
          <div className="relative aspect-[16/10] overflow-hidden bg-[#edf0e9]">
            {agenda.image_url ? (
              <img
                src={agenda.image_url}
                alt={agenda.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[#aab4aa]">
                <ImageIcon size={42} />
              </div>
            )}

            <span className="absolute left-4 top-4 rounded-full bg-[#153f32] px-3 py-1.5 text-[10px] font-semibold text-white shadow">
              {agenda.category}
            </span>
          </div>

          {/* INFORMASI AGENDA */}
          <div className="p-5 sm:p-6">
            <div className="mb-3 flex items-center gap-2 text-xs font-medium text-[#9a7a36]">
              <CalendarDays size={15} />
              {formatDate(agenda.event_date)}
            </div>

            <h3 className="line-clamp-2 text-lg font-bold leading-snug text-[#153f32] transition group-hover:text-[#a17e36]">
              {agenda.title}
            </h3>

            <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#778178]">
              {agenda.description}
            </p>

            <div className="mt-5 space-y-2 border-t border-[#edf0e9] pt-4 text-xs text-[#737e75]">
              {(agenda.start_time || agenda.end_time) && (
                <div className="flex items-center gap-2">
                  <Clock3
                    size={15}
                    className="shrink-0 text-[#153f32]"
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
                <div className="flex items-center gap-2">
                  <MapPin
                    size={15}
                    className="shrink-0 text-[#153f32]"
                  />

                  <span>{agenda.location}</span>
                </div>
              )}
            </div>

            <p className="mt-5 text-sm font-semibold text-[#153f32]">
              Lihat Detail Agenda →
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}
