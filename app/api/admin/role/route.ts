
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  // Membaca header request agar endpoint diproses secara dinamis.
  request.headers.get("cookie");

  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { message: "Belum login." },
        { status: 401 }
      );
    }

    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .in("role", ["admin", "super_admin"])
      .limit(1)
      .maybeSingle();

    if (roleError || !roleData) {
      return NextResponse.json(
        { message: "Role administrator tidak ditemukan." },
        { status: 403 }
      );
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    return NextResponse.json({
      role: roleData.role,
      isSuperAdmin: roleData.role === "super_admin",
      name:
        profile?.full_name ||
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "Administrator",
    });
  } catch (error) {
    console.error("Get admin role error:", error);

    return NextResponse.json(
      { message: "Gagal mengambil informasi administrator." },
      { status: 500 }
    );
  }
}
