
// lib/agenda-time.ts

const SOURCE_TIME_ZONE = "Asia/Jakarta";

function getDateParts(date: string) {
  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) {
    throw new Error("Format tanggal agenda tidak valid.");
  }

  return { year, month, day };
}

/**
 * Mengubah tanggal dan jam lokal WIB menjadi Date (instant UTC).
 * Contoh: 2026-12-15 09:00 WIB menjadi instant yang sama
 * ketika ditampilkan di zona waktu perangkat mana pun.
 */
export function getAgendaInstant(date: string, time: string): Date {
  const { year, month, day } = getDateParts(date);
  const [hour, minute] = time.split(":").map(Number);

  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    throw new Error("Format waktu agenda tidak valid.");
  }

  const targetUtc = Date.UTC(year, month - 1, day, hour, minute);
  let instant = targetUtc;

  // Cari instant UTC yang ketika diformat di Jakarta menghasilkan
  // kembali tanggal dan jam yang dimasukkan administrator.
  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: SOURCE_TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date(instant));

    const values = Object.fromEntries(
      parts.map((part) => [part.type, part.value])
    );

    const representedUtc = Date.UTC(
      Number(values.year),
      Number(values.month) - 1,
      Number(values.day),
      Number(values.hour),
      Number(values.minute)
    );

    const difference = targetUtc - representedUtc;

    if (difference === 0) break;

    instant += difference;
  }

  return new Date(instant);
}

/**
 * Tanggal tanpa waktu mulai tidak dikonversi.
 * Tanggal dengan waktu mulai mengikuti tanggal lokal pengunjung.
 */
export function formatAgendaDate(
  date: string,
  startTime: string | null,
  timeZone: string
): string {
  if (!date) return "-";

  let dateToFormat: Date;
  let formatTimeZone: string;

  if (startTime) {
    dateToFormat = getAgendaInstant(date, startTime);
    formatTimeZone = timeZone;
  } else {
    const { year, month, day } = getDateParts(date);

    // UTC digunakan agar tanggal kalender tidak bergeser.
    dateToFormat = new Date(Date.UTC(year, month - 1, day, 12));
    formatTimeZone = "UTC";
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: formatTimeZone,
  }).format(dateToFormat);
}

export function formatAgendaTime(
  date: string,
  time: string | null,
  timeZone: string
): string {
  if (!date || !time) return "";

  const instant = getAgendaInstant(date, time);

  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(instant);
}

export function formatAgendaTimeRange(
  date: string,
  startTime: string | null,
  endTime: string | null,
  timeZone: string
): string {
  const start = formatAgendaTime(date, startTime, timeZone);
  const end = formatAgendaTime(date, endTime, timeZone);

  if (start && end) return `${start} - ${end}`;
  if (start) return start;
  if (end) return end;

  return "";
}
