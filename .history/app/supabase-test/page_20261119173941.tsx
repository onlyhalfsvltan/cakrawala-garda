
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function SupabaseTestPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("connection_test")
    .select("*")
    .limit(1);

  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold">
          Supabase Connection Test
        </h1>

        {error ? (
          <p className="mt-4 text-red-600">
            Gagal: {error.message}
          </p>
        ) : (
          <div className="mt-4 text-green-600">
            <p>Koneksi Supabase berhasil!</p>
            <p>
              Data ditemukan: {data?.length ?? 0}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
