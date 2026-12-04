
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    // 1. Validasi asal permintaan
    const origin = request.headers.get("origin");
    const requestOrigin = new URL(request.url).origin;

    if (!origin || origin !== requestOrigin) {
      return NextResponse.json(
        { message: "Permintaan tidak diizinkan." },
        { status: 403 }
      );
    }

    // 2. Periksa sesi pengguna
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { message: "Sesi login tidak ditemukan." },
        { status: 401 }
      );
    }

    // 3. Pastikan pengguna memiliki role admin
    const { data: role, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .in("role", ["admin", "super_admin"])
      .limit(1)
      .maybeSingle();

    if (roleError || !role) {
      return NextResponse.json(
        { message: "Anda tidak memiliki akses administrator." },
        { status: 403 }
      );
    }

    // 4. Perbarui waktu terakhir aktif
    const adminClient = createAdminClient();

    const { error: updateError } = await adminClient
      .from("profiles")
      .update({
        last_seen_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (updateError) {
      console.error("Gagal memperbarui aktivitas admin:", updateError);

      return NextResponse.json(
        { message: "Gagal memperbarui aktivitas administrator." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Aktivitas berhasil diperbarui." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Admin activity error:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
