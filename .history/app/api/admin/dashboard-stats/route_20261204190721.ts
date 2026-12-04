import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    // Pastikan pengguna sudah login
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { message: "Sesi administrator tidak ditemukan." },
        { status: 401 }
      );
    }

    // Pastikan pengguna memiliki role admin atau super_admin
    const adminClient = createAdminClient();

    const { data: roles, error: roleError } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);

    if (roleError) {
      throw roleError;
    }

    const isAdmin = roles?.some(
      (item) => item.role === "admin" || item.role === "super_admin"
    );

    if (!isAdmin) {
      return NextResponse.json(
        { message: "Anda tidak memiliki akses." },
        { status: 403 }
      );
    }

    // Hitung seluruh data, tanpa filter status Draft atau Dipublikasikan
    const [
      membersResult,
      articlesResult,
      agendasResult,
      galleriesResult,
    ] = await Promise.all([
      adminClient
        .from("membership_applications")
        .select("*", { count: "exact", head: true }),

      adminClient
        .from("articles")
        .select("*", { count: "exact", head: true }),

      adminClient
        .from("agendas")
        .select("*", { count: "exact", head: true }),

      adminClient
        .from("galleries")
        .select("*", { count: "exact", head: true }),
    ]);

    const results = [
      membersResult,
      articlesResult,
      agendasResult,
      galleriesResult,
    ];

    const failedQuery = results.find((result) => result.error);

    if (failedQuery?.error) {
      throw failedQuery.error;
    }

    return NextResponse.json({
      stats: {
        members: membersResult.count ?? 0,
        articles: articlesResult.count ?? 0,
        agendas: agendasResult.count ?? 0,
        galleries: galleriesResult.count ?? 0,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    return NextResponse.json(
      { message: "Gagal mengambil ringkasan data website." },
      { status: 500 }
    );
  }
}