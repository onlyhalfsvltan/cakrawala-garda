
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  Loader2,
  X,
  Users,
  CalendarDays,
  HandHeart,
  Info,
} from "lucide-react";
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
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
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

  // Mengambil notifikasi berdasarkan akun anggota yang sedang login.
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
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
        setNotifications([]);
        setErrorMessage(
          "Sesi login tidak ditemukan. Silakan login kembali."
        );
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
      logSupabaseError(
        "Terjadi kesalahan saat mengambil notifikasi:",
        error
      );
      setErrorMessage("Terjadi kesalahan saat memuat notifikasi.");
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  // Memuat notifikasi pertama kali dan saat tab kembali aktif.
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

  // Menentukan ikon berdasarkan jenis notifikasi.
  const getNotificationIcon = (notification: Notification) => {
    const title = notification.title.toLowerCase();
    const link = notification.link?.toLowerCase() || "";

    if (title.includes("anggota") || link.includes("anggota")) {
      return <Users size={17} />;
    }

    if (title.includes("agenda") || link.includes("agenda")) {
      return <CalendarDays size={17} />;
    }

    if (title.includes("donasi") || link.includes("donasi")) {
      return <HandHeart size={17} />;
    }

    return <Info size={17} />;
  };

  // Warna ikon berdasarkan jenis notifikasi.
  const getNotificationColor = (notification: Notification) => {
    if (notification.type === "success") {
      return "bg-green-100 text-green-700";
    }

    if (notification.type === "danger") {
      return "bg-red-100 text-red-700";
    }

    const title = notification.title.toLowerCase();
    const link = notification.link?.toLowerCase() || "";

    if (title.includes("anggota") || link.includes("anggota")) {
      return "bg-purple-100 text-purple-700";
    }

    if (title.includes("agenda") || link.includes("agenda")) {
      return "bg-blue-100 text-blue-700";
    }

    if (title.includes("donasi") || link.includes("donasi")) {
      return "bg-amber-100 text-amber-700";
    }

    return "bg-gray-100 text-gray-600";
  };

  // Format tanggal Indonesia.
  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  // Menandai satu notifikasi sebagai sudah dibaca.
  const markAsRead = async (id: string) => {
    const notification = notifications.find(
      (item) => item.id === id
    );

    if (!notification || notification.is_read) {
      return true;
    }

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        logSupabaseError("Gagal memeriksa sesi:", authError);
        return false;
      }

      const { error } = await supabase
        .from("member_notifications")
        .update({ is_read: true })
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) {
        logSupabaseError("Gagal memperbarui notifikasi:", error);
        setErrorMessage("Notifikasi gagal diperbarui.");
        return false;
      }

      setNotifications((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, is_read: true }
            : item
        )
      );

      return true;
    } catch (error) {
      logSupabaseError(
        "Kesalahan saat memperbarui notifikasi:",
        error
      );
      setErrorMessage("Notifikasi gagal diperbarui.");
      return false;
    }
  };

  // Aksi ketika notifikasi diklik.
  const handleNotificationClick = async (
    notification: Notification
  ) => {
    if (!notification.is_read) {
      await markAsRead(notification.id);
    }

    setOpen(false);

    if (notification.link) {
      router.push(notification.link);
    }
  };

  // Menandai semua notifikasi sebagai sudah dibaca.
  const markAllAsRead = async () => {
    if (unreadCount === 0 || updating) return;

    setUpdating(true);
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
        logSupabaseError(
          "Gagal menandai semua notifikasi:",
          error
        );
        setErrorMessage("Notifikasi gagal diperbarui.");
        return;
      }

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          is_read: true,
        }))
      );
    } catch (error) {
      logSupabaseError(
        "Kesalahan saat memperbarui notifikasi:",
        error
      );
      setErrorMessage("Notifikasi gagal diperbarui.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="relative">
      {/* Tombol notifikasi */}
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={`Notifikasi anggota${
          unreadCount > 0
            ? `, ${unreadCount} belum dibaca`
            : ""
        }`}
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
      >
        <Bell size={19} />

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          {/* Overlay */}
          <button
            type="button"
            aria-label="Tutup notifikasi"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />

          {/* Panel notifikasi */}
         <div className="absolute right-[-56px] top-12 z-50 w-[min(380px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl sm:right-0">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  Notifikasi
                </h3>

                <p className="text-xs text-gray-500">
                  {unreadCount > 0
                    ? `${unreadCount} notifikasi belum dibaca`
                    : "Semua sudah dibaca"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => void markAllAsRead()}
                    disabled={updating}
                    title="Tandai semua dibaca"
                    className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-green-700 disabled:opacity-50"
                  >
                    {updating ? (
                      <Loader2
                        size={16}
                        className="animate-spin"
                      />
                    ) : (
                      <CheckCheck size={17} />
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100"
                  aria-label="Tutup"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Daftar notifikasi */}
            <div className="max-h-[440px] overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center gap-2 py-10 text-sm text-gray-500">
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                  Memuat notifikasi...
                </div>
              ) : errorMessage ? (
                <div className="px-5 py-8 text-center">
                  <p className="text-sm text-red-600">
                    {errorMessage}
                  </p>

                  <button
                    type="button"
                    onClick={() => void fetchNotifications()}
                    className="mt-3 text-xs font-semibold text-gray-700 transition hover:text-green-700"
                  >
                    Coba lagi
                  </button>
                </div>
              ) : notifications.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <Bell
                    size={28}
                    className="mx-auto mb-3 text-gray-300"
                  />

                  <p className="text-sm font-medium text-gray-700">
                    Belum ada notifikasi
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Informasi terbaru mengenai akun dan agenda
                    Anda akan muncul di sini.
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() =>
                      void handleNotificationClick(notification)
                    }
                    className={`w-full border-b border-gray-100 px-4 py-3 text-left transition hover:bg-gray-50 ${
                      !notification.is_read
                        ? "bg-green-50/40"
                        : "bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Ikon kategori */}
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${getNotificationColor(
                          notification
                        )}`}
                      >
                        {getNotificationIcon(notification)}
                      </span>

                      {/* Konten */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={`text-sm ${
                              notification.is_read
                                ? "font-medium text-gray-700"
                                : "font-bold text-gray-900"
                            }`}
                          >
                            {notification.title}
                          </p>

                          {!notification.is_read && (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-600" />
                          )}
                        </div>

                        <p className="mt-1 text-xs leading-relaxed text-gray-600">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-[10px] text-gray-400">
                          {formatDate(notification.created_at)}
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="border-t border-gray-100 bg-gray-50 px-4 py-2">
                <p className="text-center text-[11px] text-gray-400">
                  Menampilkan maksimal 10 notifikasi terbaru
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
