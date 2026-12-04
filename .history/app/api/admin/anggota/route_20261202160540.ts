
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type MemberStatus = "pending" | "approved" | "rejected";

// Memeriksa sesi dan hak akses administrator
async function verifyAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      supabase,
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
  .maybeSingle();

  if (roleError || !adminRole) {
    return {
      supabase,
      user: null,
      response: NextResponse.json(
        { error: "Kamu tidak memiliki akses administrator." },
        { status: 403 }
      ),
    };
  }

  return {
    supabase,
    user,
    response: null,
  };
}

// ==================================================
// GET: Mengambil seluruh data anggota dari Supabase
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

    // Menggabungkan data pendaftaran dengan email Auth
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
    // Pemeriksaan asal permintaan
    const origin = request.headers.get("origin");
    const requestOrigin = new URL(request.url).origin;

    if (origin && origin !== requestOrigin) {
      return NextResponse.json(
        { error: "Permintaan tidak diizinkan." },
        { status: 403 }
      );
    }

    // Memeriksa hak akses administrator
    const {
      user,
      response,
    } = await verifyAdmin();

    if (response) return response;

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    // Membaca data permintaan
    const body = await request.json();

    const id = body.id;
    const status = body.status as MemberStatus;

    const adminNotes =
      typeof body.admin_notes === "string"
        ? body.admin_notes.trim()
        : "";

    // Validasi input
    if (
      typeof id !== "string" ||
      !["pending", "approved", "rejected"].includes(status)
    ) {
      return NextResponse.json(
        { error: "Data perubahan status tidak valid." },
        { status: 400 }
      );
    }

    if (adminNotes.length > 2000) {
      return NextResponse.json(
        {
          error:
            "Catatan administrator maksimal 2000 karakter.",
        },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();

    // Mengambil data pengajuan terlebih dahulu
    const { data: application, error: applicationError } =
      await supabaseAdmin
        .from("membership_applications")
        .select(`
          id,
          user_id,
          full_name,
          phone,
          address,
          status
        `)
        .eq("id", id)
        .maybeSingle();

    if (applicationError) {
      console.error(
        "Gagal mengambil data pengajuan:",
        applicationError
      );

      return NextResponse.json(
        { error: "Gagal mengambil data pengajuan anggota." },
        { status: 500 }
      );
    }

    if (!application) {
      return NextResponse.json(
        { error: "Data pendaftaran anggota tidak ditemukan." },
        { status: 404 }
      );
    }

    // Memperbarui status pengajuan
    const { data, error } = await supabaseAdmin
      .from("membership_applications")
      .update({
        status,
        admin_notes: adminNotes || null,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select(`
        id,
        user_id,
        status,
        admin_notes,
        reviewed_by,
        reviewed_at
      `)
      .maybeSingle();

    if (error) {
      console.error(
        "Gagal memperbarui status anggota:",
        error
      );

      return NextResponse.json(
        { error: "Gagal memperbarui status anggota." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Data pendaftaran anggota tidak ditemukan." },
        { status: 404 }
      );
    }

    // Sinkronisasi profil hanya ketika anggota disetujui
    if (status === "approved") {
      const { data: profile, error: profileError } =
        await supabaseAdmin
          .from("profiles")
          .update({
            full_name: application.full_name.trim(),
            phone: application.phone.trim(),
            address: application.address.trim(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", application.user_id)
          .select("id")
          .maybeSingle();

      if (profileError) {
        console.error(
          "Gagal menyinkronkan profil anggota:",
          profileError
        );

        // Kembalikan status pengajuan ke kondisi sebelumnya
        await supabaseAdmin
          .from("membership_applications")
          .update({
            status: application.status,
          })
          .eq("id", id);

        return NextResponse.json(
          {
            error:
              "Status pengajuan gagal disinkronkan dengan profil anggota.",
          },
          { status: 500 }
        );
      }

      if (!profile) {
        console.error(
          "Profil anggota tidak ditemukan:",
          application.user_id
        );

        await supabaseAdmin
          .from("membership_applications")
          .update({
            status: application.status,
          })
          .eq("id", id);

        return NextResponse.json(
          {
            error:
              "Profil anggota tidak ditemukan. Status pengajuan dikembalikan.",
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      message: "Status anggota berhasil diperbarui.",
      member: data,
    });
  } catch (error) {
    console.error("Admin anggota PATCH error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
