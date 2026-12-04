
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

async function ConnectionStatus() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("connection_test")
    .select("*")
    .limit(1);

  if (error) {
    return (
      <p className="mt-4 text-red-600">
        Gagal: {error.message}
      </p>
    );
  }

  return (
    <div className="mt-4 text-green-600">
      <p>Koneksi Supabase berhasil!</p>
      <p>Data ditemukan: {data?.length ?? 0}</p>
    </div>
  );
}

export default function SupabaseTestPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold">
          Supabase Connection Test
        </h1>

        <Suspense
          fallback={
            <p className="mt-4 text-gray-500">
              Menghubungkan ke Supabase...
            </p>
          }
        >
          <ConnectionStatus />
        </Suspense>
      </div>
    </main>
  );
}
