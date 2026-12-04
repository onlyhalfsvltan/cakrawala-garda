
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Trash2, Loader2 } from "lucide-react";

type Administrator = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  last_seen_at: string | null;
  is_online: boolean;
};

export default function AdministratorPage() {
  const [administrators, setAdministrators] = useState<Administrator[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchAdministrators = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);

    try {
      const response = await fetch("/api/admin/activity", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal mengambil data administrator."
        );
      }

      setAdministrators(result.administrators || []);
      setLastUpdated(new Date());
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengambil data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAdministrators(true);

    const interval = setInterval(() => {
      void fetchAdministrators();
    }, 30_000);

    return () => clearInterval(interval);
  }, [fetchAdministrators]);

  // Menghapus administrator
  async function handleDeleteAdministrator(admin: Administrator) {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus administrator "${admin.name}"?\n\n` +
      "Tindakan ini akan menghapus hak akses administrator. " +
      "Jika akun juga memiliki role anggota, akun anggota tetap dipertahankan."
    );

    if (!confirmed) return;

    setDeletingId(admin.id);
    setError("");

    try {
      const response = await fetch("/api/admin/administrator", {
        method: "DELETE",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: admin.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Gagal menghapus administrator."
        );
      }

      window.alert(result.message || "Administrator berhasil dihapus.");

      await fetchAdministrators();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghapus administrator.";

      setError(message);
      window.alert(message);
    } finally {
      setDeletingId(null);
    }
  }

  const filteredAdministrators = administrators.filter((admin) => {
    const keyword = search.toLowerCase();

    return (
      admin.name.toLowerCase().includes(keyword) ||
      admin.email.toLowerCase().includes(keyword) ||
      admin.phone.toLowerCase().includes(keyword) ||
      admin.address.toLowerCase().includes(keyword)
    );
  });

  const onlineCount = administrators.filter(
    (admin) => admin.is_online
  ).length;

  const offlineCount = administrators.length - onlineCount;

  function formatLastSeen(value: string | null) {
    if (!value) return "Belum pernah tercatat";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Waktu tidak diketahui";
    }

    return (
      new Intl.DateTimeFormat("id-ID", {
        dateStyle: "long",
        timeStyle: "short",
        timeZone: "Asia/Jakarta",
      }).format(date) + " WIB"
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f7f2] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/admin/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#52645b] transition hover:text-[#153f32]"
        >
          <span>←</span>
          Kembali ke Dashboard
        </Link>

        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#a58b4e]">
              Administrator Management
            </p>

            <h1 className="text-2xl font-semibold text-[#153f32] sm:text-3xl">
              Manajemen Admin
            </h1>

            <p className="mt-2 text-sm text-[#7a847e]">
              Pantau informasi dan aktivitas administrator yayasan.
            </p>
          </div>

          <Link
            href="/admin/register"
            className="!text-white inline-flex items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold transition hover:bg-[#102f26]"
          >
            <span className="!text-white text-lg">+</span>
            <span className="!text-white">Tambah Administrator</span>
          </Link>
        </div>

        {/* Statistik */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e6e9e3] bg-white p-5">
            <p className="text-sm text-[#7a847e]">
              Total Admin
            </p>

            <p className="mt-2 text-3xl font-semibold text-[#153f32]">
              {loading ? "—" : administrators.length}
            </p>

            <p className="mt-1 text-xs text-[#929b94]">
              Administrator biasa
            </p>
          </div>

          <div className="rounded-2xl border border-[#e6e9e3] bg-white p-5">
            <p className="text-sm text-[#7a847e]">
              Sedang Online
            </p>

            <div className="mt-2 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
              <p className="text-3xl font-semibold text-green-700">
                {loading ? "—" : onlineCount}
              </p>
            </div>

            <p className="mt-1 text-xs text-[#929b94]">
              Aktif dalam 2 menit terakhir
            </p>
          </div>

          <div className="rounded-2xl border border-[#e6e9e3] bg-white p-5">
            <p className="text-sm text-[#7a847e]">
              Sedang Offline
            </p>

            <div className="mt-2 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-gray-400" />
              <p className="text-3xl font-semibold text-[#52645b]">
                {loading ? "—" : offlineCount}
              </p>
            </div>

            <p className="mt-1 text-xs text-[#929b94]">
              Tidak aktif lebih dari 2 menit
            </p>
          </div>
        </div>

        {/* Daftar administrator */}
        <section className="overflow-hidden rounded-2xl border border-[#e6e9e3] bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-[#edf0eb] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="font-semibold text-[#26332e]">
                Daftar Administrator
              </h2>

              <p className="mt-1 text-xs text-[#929b94]">
                Informasi akun dan aktivitas terakhir administrator.
              </p>
            </div>

            <button
              type="button"
              onClick={() => fetchAdministrators(true)}
              disabled={loading}
              className="rounded-xl border border-[#dfe4df] px-4 py-2.5 text-sm font-medium text-[#52645b] transition hover:bg-[#f7f7f2] disabled:opacity-50"
            >
              ↻ Perbarui Data
            </button>
          </div>

          <div className="p-5 sm:p-6">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, email, nomor HP, atau alamat..."
              className="mb-5 w-full rounded-xl border border-[#dfe4df] px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10"
            />

            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="py-16 text-center text-sm text-[#929b94]">
                Memuat data administrator...
              </div>
            ) : filteredAdministrators.length === 0 ? (
              <div className="py-16 text-center">
                <div className="mb-3 text-4xl">♙</div>

                <p className="font-medium text-[#52645b]">
                  {search
                    ? "Administrator tidak ditemukan."
                    : "Belum ada administrator biasa."}
                </p>

                <p className="mt-2 text-sm text-[#929b94]">
                  {search
                    ? "Coba gunakan kata kunci lainnya."
                    : "Akun administrator yang dibuat akan muncul di sini."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredAdministrators.map((admin) => (
                  <article
                    key={admin.id}
                    className="rounded-xl border border-[#e6e9e3] p-4 transition hover:border-[#cbd6cc] sm:p-5"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="font-semibold text-[#26332e]">
                            {admin.name}
                          </h3>

                          {admin.is_online ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                              <span className="h-2 w-2 rounded-full bg-green-500" />
                              Online
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                              <span className="h-2 w-2 rounded-full bg-gray-400" />
                              Offline
                            </span>
                          )}
                        </div>

                        <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                          <div>
                            <p className="text-xs text-[#929b94]">
                              Email
                            </p>

                            <p className="mt-1 break-all text-[#52645b]">
                              {admin.email}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-[#929b94]">
                              Nomor Handphone
                            </p>

                            <p className="mt-1 text-[#52645b]">
                              {admin.phone}
                            </p>
                          </div>

                          <div className="sm:col-span-2">
                            <p className="text-xs text-[#929b94]">
                              Alamat Lengkap
                            </p>

                            <p className="mt-1 break-words text-[#52645b]">
                              {admin.address}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
                        <div className="rounded-xl bg-[#f7f7f2] p-4 lg:min-w-56">
                          <p className="text-xs font-medium text-[#929b94]">
                            Terakhir Aktif
                          </p>

                          <p className="mt-2 text-sm font-semibold text-[#52645b]">
                            {formatLastSeen(admin.last_seen_at)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            void handleDeleteAdministrator(admin)
                          }
                          disabled={deletingId !== null}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === admin.id ? (
                            <>
                              <Loader2
                                size={16}
                                className="animate-spin"
                              />
                              Menghapus...
                            </>
                          ) : (
                            <>
                              <Trash2 size={16} />
                              Hapus Administrator
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <div className="mt-6 border-t border-[#edf0eb] pt-4">
              <p className="text-xs text-[#929b94]">
                {lastUpdated
                  ? `Pembaruan terakhir: ${lastUpdated.toLocaleTimeString(
                      "id-ID",
                      {
                        timeZone: "Asia/Jakarta",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      }
                    )} WIB`
                  : "Belum ada pembaruan data."}
              </p>

              <p className="mt-1 text-xs text-[#929b94]">
                Data diperbarui otomatis setiap 30 detik.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
