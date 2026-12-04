
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Notification = {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: "success" | "danger" | "info";
  link: string | null;
  is_read: boolean;
  created_at: string;
};

export default function NotificationBell() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length;

  const logSupabaseError = (label: string, error: unknown) => {
    console.error(label, error);

    if (error && typeof error === "object") {
      const details = Object.fromEntries(
        Object.getOwnPropertyNames(error).map((key) => [
          key,
          (error as Record<string, unknown>)[key],
        ])
      );

      console.error(`${label} - detail:`, details);
    }
  };

  const fetchNotifications = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) {
        logSupabaseError("Gagal memeriksa pengguna:", authError);
        setErrorMessage("Gagal memeriksa sesi login.");
        return;
      }

      if (!user) {
        setErrorMessage("Sesi login tidak ditemukan. Silakan login kembali.");
        return;
      }

      const { data, error } = await supabase
        .from("member_notifications")
        .select(
          "id, user_id, title, message, type, link, is_read, created_at"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10);

      if (error) {
        logSupabaseError("Gagal mengambil notifikasi:", error);
        setErrorMessage("Notifikasi gagal dimuat.");
        return;
      }

      setNotifications((data || []) as Notification[]);
    } catch (error) {
      logSupabaseError("Terjadi kesalahan saat mengambil notifikasi:", error);
      setErrorMessage("Terjadi kesalahan saat memuat notifikasi.");
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void fetchNotifications();

    const handleFocus = () => {
      void fetchNotifications();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchNotifications]);

  async function markAsRead(notificationId: string) {
    const notification = notifications.find(
      (item) => item.id === notificationId
    );

    if (!notification || notification.is_read) return;

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        logSupabaseError("Gagal memeriksa sesi:", authError);
        return;
      }

      const { error } = await supabase
        .from("member_notifications")
        .update({ is_read: true })
        .eq("id", notificationId)
        .eq("user_id", user.id);

      if (error) {
        logSupabaseError("Gagal memperbarui notifikasi:", error);
        setErrorMessage("Notifikasi gagal diperbarui.");
        return;
      }

      setNotifications((current) =>
        current.map((item) =>
          item.id === notificationId
            ? { ...item, is_read: true }
            : item
        )
      );
    } catch (error) {
      logSupabaseError("Kesalahan saat memperbarui notifikasi:", error);
      setErrorMessage("Notifikasi gagal diperbarui.");
    }
  }

  async function handleNotificationClick(notification: Notification) {
    await markAsRead(notification.id);
    setIsOpen(false);

    if (notification.link) {
      router.push(notification.link);
    }
  }

  async function markAllAsRead() {
    if (unreadCount === 0 || isUpdating) return;

    setIsUpdating(true);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        logSupabaseError("Gagal memeriksa sesi:", authError);
        setErrorMessage("Sesi login tidak ditemukan.");
        return;
      }

      const { error } = await supabase
        .from("member_notifications")
        .update({ is_read: true })
        .eq("user_id", user.id)
        .eq("is_read", false);

      if (error) {
        logSupabaseError("Gagal menandai semua notifikasi:", error);
        setErrorMessage("Notifikasi gagal diperbarui.");
        return;
      }

      setNotifications((current) =>
        current.map((item) => ({ ...item, is_read: true }))
      );
    } catch (error) {
      logSupabaseError("Kesalahan saat memperbarui notifikasi:", error);
      setErrorMessage("Notifikasi gagal diperbarui.");
    } finally {
      setIsUpdating(false);
    }
  }

  function formatDate(date: string) {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  }

  function getNotificationStyle(type: Notification["type"]) {
    if (type === "success") {
      return {
        icon: "✓",
        className: "bg-[#EAF4EC] text-[#28764B]",
      };
    }

    if (type === "danger") {
      return {
        icon: "!",
        className: "bg-red-50 text-red-600",
      };
    }

    return {
      icon: "i",
      className: "bg-[#EAF0ED] text-[#153F32]",
    };
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-label={`Notifikasi${
          unreadCount > 0 ? `, ${unreadCount} belum dibaca` : ""
        }`}
        aria-expanded={isOpen}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8EAE5] bg-white text-xl text-[#153F32] transition hover:bg-[#F7F7F2]"
      >
        ♧

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-[#E8EAE5] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[#EEF0EB] px-4 py-4">
              <div>
                <h3 className="font-bold text-[#153F32]">
                  Notifikasi
                </h3>

                <p className="mt-1 text-xs text-[#8A938E]">
                  {unreadCount > 0
                    ? `${unreadCount} notifikasi belum dibaca`
                    : "Semua notifikasi sudah dibaca"}
                </p>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => void markAllAsRead()}
                  disabled={isUpdating}
                  className="text-xs font-semibold text-[#153F32] transition hover:text-[#B18D42] disabled:opacity-50"
                >
                  {isUpdating ? "Memproses..." : "Baca semua"}
                </button>
              )}
            </div>

            <div className="max-h-[420px] overflow-y-auto">
              {isLoading ? (
                <div className="px-4 py-10 text-center text-sm text-[#8A938E]">
                  Memuat notifikasi...
                </div>
              ) : errorMessage ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-sm text-red-600">
                    {errorMessage}
                  </p>

                  <button
                    type="button"
                    onClick={() => void fetchNotifications()}
                    className="mt-3 text-xs font-semibold text-[#153F32] hover:text-[#B18D42]"
                  >
                    Coba lagi
                  </button>
                </div>
              ) : notifications.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <div className="text-3xl text-[#B8C0BA]">
                    ♧
                  </div>

                  <p className="mt-3 text-sm font-semibold text-[#536159]">
                    Belum ada notifikasi
                  </p>

                  <p className="mt-1 text-xs text-[#8A938E]">
                    Informasi terbaru akan muncul di sini.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => {
                  const style = getNotificationStyle(notification.type);

                  return (
                    <button
                      key={notification.id}
                      type="button"
                      onClick={() =>
                        void handleNotificationClick(notification)
                      }
                      className={`flex w-full gap-3 border-b border-[#EEF0EB] px-4 py-4 text-left transition hover:bg-[#F7F7F2] ${
                        !notification.is_read
                          ? "bg-[#FAFBF8]"
                          : "bg-white"
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${style.className}`}
                      >
                        {style.icon}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-sm font-bold text-[#26332E]">
                            {notification.title}
                          </span>

                          {!notification.is_read && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#B18D42]" />
                          )}
                        </span>

                        <span className="mt-1 block text-xs leading-5 text-[#6B756F]">
                          {notification.message}
                        </span>

                        <span className="mt-2 block text-[10px] text-[#9AA29D]">
                          {formatDate(notification.created_at)}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="border-t border-[#EEF0EB] px-4 py-3">
              <p className="text-center text-[10px] text-[#9AA29D]">
                Menampilkan maksimal 10 notifikasi terbaru
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
