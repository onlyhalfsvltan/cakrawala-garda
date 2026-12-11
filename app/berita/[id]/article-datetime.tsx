
"use client";

import { useEffect, useState } from "react";

type Props = {
  date: string | null;
  label?: string;
};

export default function ArticleDateTime({
  date,
  label,
}: Props) {
  const [timeZone, setTimeZone] = useState<string | null>(null);

  useEffect(() => {
    const browserTimeZone =
      Intl.DateTimeFormat().resolvedOptions().timeZone;

    setTimeZone(browserTimeZone || "Asia/Jakarta");
  }, []);

  if (!date) {
    return (
      <p>
        {label && (
          <span className="font-semibold text-white/90">
            {label}
          </span>
        )}{" "}
        Tidak tersedia
      </p>
    );
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return (
      <p>
        {label && (
          <span className="font-semibold text-white/90">
            {label}
          </span>
        )}{" "}
        Tanggal tidak valid
      </p>
    );
  }

  const formattedDate = new Intl.DateTimeFormat("id-ID", {
    timeZone: timeZone ?? "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    ...(timeZone ? { timeZoneName: "short" as const } : {}),
  }).format(parsed);

  return (
    <p>
      {label && (
        <span className="font-semibold text-white/90">
          {label}
        </span>
      )}{" "}
      {formattedDate}
      {!timeZone && " WIB"}
    </p>
  );
}
