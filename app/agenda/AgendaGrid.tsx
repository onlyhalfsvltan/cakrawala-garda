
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

// Jakarta merupakan zona waktu sumber (WIB / UTC+7).
const SOURCE_TIME_ZONE = "Asia/Jakarta";

// Mengubah tanggal dan jam WIB menjadi instant UTC.
function getAgendaInstant(date: string, time: string): Date | null {
  if (!date || !time) return null;

  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);

  if (
    !year ||
    !month ||
    !day ||
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }

  const instant = new Date(
    Date.UTC(year, month - 1, day, hour - 7, minute)
  );

  return Number.isNaN(instant.getTime()) ? null : instant;
}

// Format tanggal agenda.
function formatDate(
  date: string,
  startTime: string | null,
  endTime: string | null,
  timeZone: string | null
) {
  if (!date) return "-";

  const agendaTime = startTime || endTime;

  // Sebelum zona waktu browser diketahui, tampilkan tanggal sumber.
  if (!timeZone || !agendaTime) {
    const [year, month, day] = date.split("-").map(Number);

    if (!year || !month || !day) return "Tanggal tidak valid";

    const dateOnly = new Date(
      Date.UTC(year, month - 1, day, 12)
    );

    return new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(dateOnly);
  }

  const instant = getAgendaInstant(date, agendaTime);

  if (!instant) return "Tanggal tidak valid";

  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  }).format(instant);
}

// Format waktu agenda.
function formatTime(
  date: string,
  time: string | null,
  timeZone: string | null
) {
  if (!time) return "";

  // Format WIB yang konsisten saat server dan browser pertama kali render.
  if (!timeZone) {
    return `${time.slice(0, 5).replace(":", ".")} WIB`;
  }

  const instant = getAgendaInstant(date, time);

  if (!instant) return "Waktu tidak valid";

  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
    timeZoneName: "short",
  }).format(instant);
}

// Format rentang waktu agenda.
function formatTimeRange(
  date: string,
  startTime: string | null,
  endTime: string | null,
  timeZone: string | null
) {
  const start = formatTime(date, startTime, timeZone);
  const end = formatTime(date, endTime, timeZone);

  if (start && end) {
    if (!timeZone) {
      return `${start} – ${end.replace(" WIB", "")} WIB`;
    }

    return `${start} – ${end}`;
  }

  if (start) return start;
  if (end) return end;

  return "";
}

export default function AgendaGrid({
  agendas,
}: {
  agendas: Agenda[];
}) {
  const gridRef = useRef<HTMLDivElement | null>(null);

  const [isVisible, setIsVisible] = useState(false);

  // null memastikan hasil render server dan render pertama browser sama.
  const [timeZone, setTimeZone] = useState<string | null>(null);

  // Deteksi zona waktu pengunjung setelah komponen dimuat.
  useEffect(() => {
    const browserTimeZone =
      Intl.DateTimeFormat().resolvedOptions().timeZone;

    if (browserTimeZone) {
      setTimeZone(browserTimeZone);
    } else {
      setTimeZone(SOURCE_TIME_ZONE);
    }
  }, []);

  // Animasi ketika daftar agenda terlihat di layar.
  useEffect(() => {
    const grid = gridRef.current;

    if (!grid) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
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
            transitionDelay: isVisible
              ? `${(index % 6) * 120}ms`
              : "0ms",
            transitionTimingFunction:
              "cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className={`group block overflow-hidden rounded-2xl border border-[#e7eae3] bg-white shadow-sm transition-[transform,opacity,border-color,box-shadow] duration-[850ms] ease-out hover:-translate-y-2 hover:border-[#d8b76a] hover:shadow-[0_20px_45px_rgba(21,63,50,0.12)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none ${
            isVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-6 opacity-0"
          }`}
        >
          {/* POSTER */}
          <div className="relative aspect-[16/10] overflow-hidden bg-[#edf0e9]">
            {agenda.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={agenda.image_url}
                alt={`Poster ${agenda.title}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"
              />
            ) : (
              <div
                className="flex h-full items-center justify-center text-[#aab4aa]"
                aria-label="Poster tidak tersedia"
              >
                <ImageIcon
                  size={48}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </div>
            )}

            <span className="absolute left-4 top-4 rounded-full bg-[#153f32] px-4 py-2 text-xs font-semibold text-white shadow-md sm:text-[13px]">
              {agenda.category}
            </span>
          </div>

          {/* INFORMASI KEGIATAN */}
          <div className="p-6 sm:p-7">
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-[#9a7a36] sm:text-[15px]">
              <CalendarDays
                size={18}
                className="shrink-0"
                aria-hidden="true"
              />
              <span>
                {formatDate(
                  agenda.event_date,
                  agenda.start_time,
                  agenda.end_time,
                  timeZone
                )}
              </span>
            </div>

            <h2 className="line-clamp-2 text-xl font-bold leading-snug text-[#153f32] transition-colors duration-300 group-hover:text-[#a17e36] sm:text-2xl">
              {agenda.title}
            </h2>

            <p className="mt-4 line-clamp-3 text-base leading-8 text-[#778178] sm:text-[17px] sm:leading-8">
              {agenda.description}
            </p>

            {(agenda.start_time ||
              agenda.end_time ||
              agenda.location) && (
              <div className="mt-6 space-y-3 border-t border-[#edf0e9] pt-5 text-sm leading-7 text-[#737e75] sm:text-[15px]">
                {(agenda.start_time || agenda.end_time) && (
                  <div className="flex items-start gap-3">
                    <Clock3
                      size={18}
                      className="mt-1 shrink-0 text-[#153f32]"
                      aria-hidden="true"
                    />
                    <span>
                      {formatTimeRange(
                        agenda.event_date,
                        agenda.start_time,
                        agenda.end_time,
                        timeZone
                      )}
                    </span>
                  </div>
                )}

                {agenda.location && (
                  <div className="flex items-start gap-3">
                    <MapPin
                      size={18}
                      className="mt-1 shrink-0 text-[#153f32]"
                      aria-hidden="true"
                    />
                    <span>{agenda.location}</span>
                  </div>
                )}
              </div>
            )}

            <div className="mt-6 border-t border-[#edf0e9] pt-5">
              <span className="inline-flex items-center gap-2 text-base font-bold text-[#153f32] transition-[gap,color] duration-300 group-hover:gap-3 group-hover:text-[#a17e36] sm:text-[17px]">
                Lihat rincian
                <span className="text-xl" aria-hidden="true">
                  →
                </span>
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
