
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Endpoint ini menggunakan sesi pengguna dan harus berjalan saat request.
export const dynamic = "force-dynamic";

function getErrorDetails(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  if (typeof error === "object" && error !== null) {
    return Object.fromEntries(
      Object.getOwnPropertyNames(error).map((key) => [
        key,
        (error as Record<string, unknown>)[key],
      ])
    );
  }

  return { message: String(error) };
}

export async function GET() {
  try {
    // Memastikan endpoint berjalan dalam konteks request.
    await connection();

    // Memeriksa sesi pengguna.
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      if (authError) {
        console.error(
          "Dashboard stats authentication error:",
          getErrorDetails(authError)
        );
      }

      return NextResponse.json(
        { message: "Sesi administrator tidak ditemukan." },
        { status: 401 }
      );
    }

    // Memeriksa role administrator.
    const adminClient = createAdminClient();

    const { data: roles, error: roleError } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);

    if (roleError) {
      console.error(
        "Dashboard stats role query error:",
        getErrorDetails(roleError)
      );

      return NextResponse.json(
        { message: "Gagal memeriksa hak akses administrator." },
        { status: 500 }
      );
    }

    const isAdmin = roles?.some(
      (item) =>
        item.role === "admin" || item.role === "super_admin"
    );

    if (!isAdmin) {
      return NextResponse.json(
        { message: "Anda tidak memiliki akses." },
        { status: 403 }
      );
    }

    // Menghitung seluruh data pada masing-masing tabel.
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

    // Memeriksa error setiap tabel.
    const queryResults = [
      { table: "membership_applications", result: membersResult },
      { table: "articles", result: articlesResult },
      { table: "agendas", result: agendasResult },
      { table: "galleries", result: galleriesResult },
    ];

    const failedQueries = queryResults.filter(
      (item) => item.result.error
    );

    if (failedQueries.length > 0) {
      failedQueries.forEach((item) => {
        console.error(
          `Dashboard stats error pada tabel ${item.table}:`,
          getErrorDetails(item.result.error)
        );
      });

      return NextResponse.json(
        {
          message: "Gagal menghitung salah satu atau beberapa tabel.",
          failedTables: failedQueries.map((item) => item.table),
        },
        { status: 500 }
      );
    }

    // Mengirim hasil penghitungan.
    return NextResponse.json({
      stats: {
        members: membersResult.count ?? 0,
        articles: articlesResult.count ?? 0,
        agendas: agendasResult.count ?? 0,
        galleries: galleriesResult.count ?? 0,
      },
    });
  } catch (error) {
    console.error(
      "Dashboard stats unexpected error:",
      getErrorDetails(error)
    );

    return NextResponse.json(
      { message: "Gagal mengambil ringkasan data website." },
      { status: 500 }
    );
  }
}
