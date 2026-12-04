import { createClient } from ".../.../lib/supabase/server";
export default async function SupabaseTestPage() {
  const supabase = await createClient();

  const { error } = await supabase
    .from("connection_test")
    .select("*")
    .limit(1);

  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold">
          Supabase Connection Test
        </h1>

        {error?.code === "PGRST205" ? (
          <p className="mt-4 text-green-600">
            Koneksi Supabase berhasil!
            Tabel pengujian belum dibuat.
          </p>
        ) : error ? (
          <p className="mt-4 text-red-600">
            Gagal: {error.message}
          </p>
        ) : (
          <p className="mt-4 text-green-600">
            Koneksi Supabase berhasil!
          </p>
        )}
      </div>
    </main>
  );
}
