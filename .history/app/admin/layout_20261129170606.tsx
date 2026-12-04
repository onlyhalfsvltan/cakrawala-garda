
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();

  useEffect(() => {
    // Jangan mencatat aktivitas dari halaman login dan register.
    if (
      pathname === "/admin/login" ||
      pathname === "/admin/register"
    ) {
      return;
    }

    let interval: ReturnType<typeof setInterval> | undefined;

    const updateActivity = async () => {
      if (document.visibilityState !== "visible") return;

      try {
        await fetch("/api/admin/activity", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
        });
      } catch (error) {
        console.error("Gagal memperbarui aktivitas admin:", error);
      }
    };

    updateActivity();

    interval = setInterval(updateActivity, 30_000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        updateActivity();
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      if (interval) clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [pathname]);

  return <>{children}</>;
}
