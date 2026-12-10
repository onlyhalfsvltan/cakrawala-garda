
"use client";

import { useEffect, useState } from "react";

const SOURCE_TIME_ZONE = "Asia/Jakarta";

type Props = {
  date: string;
  startTime?: string | null;
  endTime?: string | null;
  showDate?: boolean;
  showTime?: boolean;
  className?: string;
};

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

function formatDate(
  date: string,
  time: string | null,
  timeZone: string | null
): string {
  if (time) {
    const instant = getAgendaInstant(date, time);

    if (!instant) return "Tanggal tidak valid";

    return new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: timeZone ?? SOURCE_TIME_ZONE,
    }).format(instant);
  }

  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) return "Tanggal tidak valid";

  const dateOnly = new Date(Date.UTC(year, month - 1, day, 12));

  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(dateOnly);
}

function formatTime(
  date: string,
  time: string | null,
  timeZone: string | null
): string {
  if (!time) return "";

  const instant = getAgendaInstant(date, time);

  if (!instant) return "Waktu tidak valid";

  // Render pertama menggunakan format WIB yang konsisten
  // antara server dan browser.
  if (!timeZone) {
    return `${time.slice(0, 5).replace(":", ".")} WIB`;
  }

  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
    timeZoneName: "short",
  }).format(instant);
}

export default function AgendaLocalDateTime({
  date,
  startTime = null,
  endTime = null,
  showDate = true,
  showTime = true,
  className = "",
}: Props) {
  // null memastikan render pertama server dan browser sama.
  const [timeZone, setTimeZone] = useState<string | null>(null);

  useEffect(() => {
    const browserTimeZone =
      Intl.DateTimeFormat().resolvedOptions().timeZone;

    setTimeZone(browserTimeZone || SOURCE_TIME_ZONE);
  }, []);

  const dateTime = startTime || endTime;

  const formattedDate = formatDate(
    date,
    dateTime,
    timeZone
  );

  const formattedStart = formatTime(
    date,
    startTime,
    timeZone
  );

  const formattedEnd = formatTime(
    date,
    endTime,
    timeZone
  );

  let formattedTime = "";

  if (formattedStart && formattedEnd) {
    if (!timeZone) {
      formattedTime = `${formattedStart} – ${formattedEnd.replace(" WIB", "")} WIB`;
    } else {
      formattedTime = `${formattedStart} – ${formattedEnd}`;
    }
  } else if (formattedStart) {
    formattedTime = formattedStart;
  } else if (formattedEnd) {
    formattedTime = formattedEnd;
  }

  return (
    <span className={className}>
      {showDate && formattedDate}
      {showDate && showTime && formattedTime && " · "}
      {showTime && formattedTime}
    </span>
  );
}
