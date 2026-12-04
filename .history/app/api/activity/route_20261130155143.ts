
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// POST: Mencatat aktivitas admin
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

    const { data: role, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .in("role", ["admin", "super_admin"])
      .limit(1)
      .maybeSingle();

    if (roleError || !role) {
      return NextResponse.json(
        { message: "Akses ditolak." },
        { status: 403 }
      );
    }

    const adminClient = createAdminClient();

    const { error: updateError } = await adminClient
      .from("profiles")
      .update({
        last_seen_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (updateError) {
      throw updateError;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update administrator activity error:", error);

    return NextResponse.json(
      { message: "Gagal memperbarui aktivitas administrator." },
      { status: 500 }
    );
  }
}

// GET: Mengambil daftar admin khusus Super Admin
export async function GET() {
  try {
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

    const { data: superAdminRole, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "super_admin")
      .maybeSingle();

    if (roleError || !superAdminRole) {
      return NextResponse.json(
        { message: "Hanya Super Admin yang dapat melihat aktivitas admin." },
        { status: 403 }
      );
    }

    const adminClient = createAdminClient();

    const { data: roles, error: rolesError } = await adminClient
      .from("user_roles")
      .select("user_id")
      .eq("role", "admin");

    if (rolesError) throw rolesError;

    const adminIds = [
      ...new Set((roles || []).map((item) => item.user_id)),
    ];

    if (adminIds.length === 0) {
      return NextResponse.json({ administrators: [] });
    }

    const { data: profiles, error: profilesError } = await adminClient
      .from("profiles")
      .select("id, full_name, phone, address, last_seen_at")
      .in("id", adminIds);

    if (profilesError) throw profilesError;

    const usersById = new Map<string, string | null>();

    let page = 1;
    const perPage = 1000;

    while (true) {
      const { data, error } =
        await adminClient.auth.admin.listUsers({ page, perPage });

      if (error) throw error;

      for (const authUser of data.users) {
        if (adminIds.includes(authUser.id)) {
          usersById.set(authUser.id, authUser.email || null);
        }
      }

      if (data.users.length < perPage) break;

      page++;
    }

    const now = Date.now();

    const administrators = (profiles || []).map((profile) => {
      const lastSeen = profile.last_seen_at
        ? new Date(profile.last_seen_at).getTime()
        : null;

      const isOnline =
        lastSeen !== null &&
        now - lastSeen >= 0 &&
        now - lastSeen <= 120_000;

      return {
        id: profile.id,
        name: profile.full_name || "Nama belum tersedia",
        email: usersById.get(profile.id) || "-",
        phone: profile.phone || "-",
        address: profile.address || "-",
        last_seen_at: profile.last_seen_at,
        is_online: isOnline,
      };
    });

    return NextResponse.json({ administrators });
  } catch (error) {
    console.error("Get administrator activity error:", error);

    return NextResponse.json(
      { message: "Gagal mengambil data aktivitas administrator." },
      { status: 500 }
    );
  }
}
