
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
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

    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .in("role", ["admin", "super_admin"])
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json(
        { message: "Role administrator tidak ditemukan." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      role: data.role,
      isSuperAdmin: data.role === "super_admin",
    });
  } catch (error) {
    console.error("Get admin role error:", error);

    return NextResponse.json(
      { message: "Gagal memeriksa role administrator." },
      { status: 500 }
    );
  }
}
