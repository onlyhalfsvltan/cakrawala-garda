
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const ALLOWED_CATEGORIES = [
  "Agenda",
  "Berita",
  "Galeri",
  "Anggota",
  "Administrator",
  "Donasi",
  "Sistem",
];

async function getAuthenticatedAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      error: NextResponse.json(
        { message: "Sesi login tidak ditemukan." },
        { status: 401 }
      ),
    };
  }

  const adminClient = createAdminClient();

  const { data: roles, error: roleError } = await adminClient
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["admin", "super_admin"]);

  if (roleError) {
    throw roleError;
  }

  if (!roles || roles.length === 0) {
    return {
      error: NextResponse.json(
        { message: "Akses ditolak. Hanya administrator yang diizinkan." },
        { status: 403 }
      ),
    };
  }

  // Jika akun memiliki kedua role, prioritaskan super_admin.
  const role = roles.some((item) => item.role === "super_admin")
    ? "super_admin"
    : "admin";

  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw profileError;
  }

  return {
    user,
    role,
    name:
      profile?.full_name ||
      user.user_metadata?.full_name ||
      user.email?.split("@")[0] ||
      "Administrator",
    adminClient,
  };
}

// POST: Menyimpan aktivitas administrator
export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    const requestOrigin = new URL(request.url).origin;

    if (!origin || origin !== requestOrigin) {
      return NextResponse.json(
        { message: "Permintaan tidak diizinkan." },
        { status: 403 }
      );
    }

    const admin = await getAuthenticatedAdmin();

    if (admin.error) {
      return admin.error;
    }

    const body = await request.json();

    const action =
      typeof body.action === "string" ? body.action.trim() : "";

    const category =
      typeof body.category === "string" ? body.category.trim() : "";

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : "";

    if (
      !action ||
      !category ||
      !description ||
      action.length > 100 ||
      description.length > 500 ||
      !ALLOWED_CATEGORIES.includes(category)
    ) {
      return NextResponse.json(
        { message: "Data aktivitas tidak valid." },
        { status: 400 }
      );
    }

    const { error: insertError } = await admin.adminClient
      .from("admin_activity_logs")
      .insert({
        user_id: admin.user.id,
        user_name: admin.name,
        user_role: admin.role,
        action,
        category,
        description,
      });

    if (insertError) {
      throw insertError;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Create admin activity log error:", error);

    return NextResponse.json(
      { message: "Gagal menyimpan riwayat aktivitas." },
      { status: 500 }
    );
  }
}

// GET: Mengambil 30 aktivitas terbaru untuk administrator
export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();

    if (admin.error) {
      return admin.error;
    }

    const { data: activities, error: activitiesError } =
      await admin.adminClient
        .from("admin_activity_logs")
        .select(
          "id, user_id, user_name, user_role, action, category, description, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(30);

    if (activitiesError) {
      throw activitiesError;
    }

    return NextResponse.json({
      activities: activities || [],
    });
  } catch (error) {
    console.error("Get admin activity logs error:", error);

    return NextResponse.json(
      { message: "Gagal mengambil riwayat aktivitas." },
      { status: 500 }
    );
  }
}
