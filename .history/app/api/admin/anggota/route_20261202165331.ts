
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type MemberStatus = "pending" | "approved" | "rejected";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Memeriksa sesi dan hak akses administrator
async function verifyAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      user: null,
      response: NextResponse.json(
        { error: "Silakan login sebagai administrator." },
        { status: 401 }
      ),
    };
  }

  const { data: adminRole, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["admin", "super_admin"])
    .limit(1)
    .maybeSingle();

  if (roleError) {
    console.error("Gagal memeriksa role administrator:", roleError);

    return {
      user: null,
      response: NextResponse.json(
        { error: "Gagal memverifikasi hak akses administrator." },
        { status: 500 }
      ),
    };
  }

  if (!adminRole) {
    return {
      user: null,
      response: NextResponse.json(
        { error: "Kamu tidak memiliki akses administrator." },
        { status: 403 }
      ),
    };
  }

  return {
    user,
    response: null,
  };
}

// ==================================================
// GET: Mengambil seluruh data anggota
// ==================================================
export async function GET() {
  try {
    const { response } = await verifyAdmin();

    if (response) return response;

    const supabaseAdmin = createAdminClient();

    const { data: applications, error } = await supabaseAdmin
      .from("membership_applications")
      .select(`
        id,
        user_id,
        full_name,
        phone,
        address,
        reason,
        status,
        admin_notes,
        reviewed_at,
        created_at
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal mengambil pendaftaran:", error);

      return NextResponse.json(
        { error: "Gagal mengambil data anggota." },
        { status: 500 }
      );
    }

    // Mengambil email pengguna dari Supabase Auth
    const emailByUserId = new Map<string, string>();

    let page = 1;
    const perPage = 1000;

    while (true) {
      const {
        data,
        error: usersError,
      } = await supabaseAdmin.auth.admin.listUsers({
        page,
        perPage,
      });

      if (usersError) {
        console.error(
          "Gagal mengambil email pengguna:",
          usersError
        );

        return NextResponse.json(
          { error: "Gagal mengambil informasi email anggota." },
          { status: 500 }
        );
      }

      for (const authUser of data.users) {
        emailByUserId.set(
          authUser.id,
          authUser.email ?? ""
        );
      }

      if (data.users.length < perPage) {
        break;
      }

      page++;
    }

    const members = (applications ?? []).map((application) => ({
      id: application.id,
      userId: application.user_id,
      name: application.full_name,
      email: emailByUserId.get(application.user_id) ?? "",
      phone: application.phone,
      address: application.address,
      reason: application.reason,
      status: application.status,
      adminNotes: application.admin_notes,
      reviewedAt: application.reviewed_at,
      joinDate: application.created_at,
    }));

    return NextResponse.json({ members });
  } catch (error) {
    console.error("Admin anggota GET error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}

// ==================================================
// PATCH: Mengubah status pendaftaran anggota
// ==================================================
export async function PATCH(request: Request) {
  try {
    // 1. Validasi asal request untuk perlindungan CSRF
    const origin = request.headers.get("origin");
    const requestOrigin = new URL(request.url).origin;

    if (!origin || origin !== requestOrigin) {
      return NextResponse.json(
        { error: "Permintaan tidak diizinkan." },
        { status: 403 }
      );
    }

    // 2. Pastikan request menggunakan JSON
    if (!request.headers.get("content-type")?.includes("application/json")) {
      return NextResponse.json(
        { error: "Format permintaan tidak valid." },
        { status: 415 }
      );
    }

    // 3. Verifikasi administrator
    const { user, response } = await verifyAdmin();

    if (response) return response;

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    // 4. Membaca dan memvalidasi JSON
    let body: Record<string, unknown>;

    try {
      const parsedBody: unknown = await request.json();

      if (
        !parsedBody ||
        typeof parsedBody !== "object" ||
        Array.isArray(parsedBody)
      ) {
        return NextResponse.json(
          { error: "Data permintaan tidak valid." },
          { status: 400 }
        );
      }

      body = parsedBody as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { error: "Format JSON tidak valid." },
        { status: 400 }
      );
    }

    // 5. Validasi input
    const id = typeof body.id === "string" ? body.id.trim() : "";
    const status = body.status;

    if (!UUID_REGEX.test(id)) {
      return NextResponse.json(
        { error: "ID pendaftaran tidak valid." },
        { status: 400 }
      );
    }

    if (
      typeof status !== "string" ||
      !["pending", "approved", "rejected"].includes(status)
    ) {
      return NextResponse.json(
        { error: "Status perubahan tidak valid." },
        { status: 400 }
      );
    }

    if (
      body.admin_notes !== undefined &&
      body.admin_notes !== null &&
      typeof body.admin_notes !== "string"
    ) {
      return NextResponse.json(
        { error: "Format catatan administrator tidak valid." },
        { status: 400 }
      );
    }

    const adminNotes =
      typeof body.admin_notes === "string"
        ? body.admin_notes.trim()
        : "";

    if (adminNotes.length > 2000) {
      return NextResponse.json(
        {
          error: "Catatan administrator maksimal 2000 karakter.",
        },
        { status: 400 }
      );
    }

    // 6. Jalankan transaksi melalui RPC
    const supabaseAdmin = createAdminClient();

    const { data, error } = await supabaseAdmin.rpc(
      "review_membership_application",
      {
        p_application_id: id,
        p_status: status as MemberStatus,
        p_admin_notes: adminNotes,
        p_reviewed_by: user.id,
      }
    );

    if (error) {
      console.error("Gagal memproses perubahan anggota:", {
        message: error.message,
        code: error.code,
        details: error.details,
      });

      if (error.message.includes("APPLICATION_NOT_FOUND")) {
        return NextResponse.json(
          { error: "Data pendaftaran anggota tidak ditemukan." },
          { status: 404 }
        );
      }

      if (error.message.includes("PROFILE_NOT_FOUND")) {
        return NextResponse.json(
          {
            error:
              "Profil anggota tidak ditemukan. Tidak ada perubahan yang disimpan.",
          },
          { status: 409 }
        );
      }

      return NextResponse.json(
        {
          error:
            "Gagal memperbarui data anggota. Tidak ada perubahan yang disimpan.",
        },
        { status: 500 }
      );
    }

    const updatedMember = Array.isArray(data) ? data[0] : null;

    if (!updatedMember) {
      return NextResponse.json(
        { error: "Data pendaftaran anggota tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Status anggota berhasil diperbarui.",
      member: {
        id: updatedMember.id,
        user_id: updatedMember.user_id,
        status: updatedMember.status,
        admin_notes: updatedMember.admin_notes,
        reviewed_by: updatedMember.reviewed_by,
        reviewed_at: updatedMember.reviewed_at,
      },
    });
  } catch (error) {
    console.error("Admin anggota PATCH error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
