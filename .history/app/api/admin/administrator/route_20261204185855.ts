
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const adminClient = createAdminClient();

    // Pastikan pengguna sudah login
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

    // Hanya super_admin yang boleh menghapus administrator
    const { data: requesterRoles, error: requesterRoleError } =
      await adminClient
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);

    if (requesterRoleError) {
      throw requesterRoleError;
    }

    const isSuperAdmin = requesterRoles?.some(
      (item) => item.role === "super_admin"
    );

    if (!isSuperAdmin) {
      return NextResponse.json(
        { message: "Hanya Super Admin yang dapat menghapus administrator." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const targetUserId = body.userId;

    if (!targetUserId || typeof targetUserId !== "string") {
      return NextResponse.json(
        { message: "ID administrator tidak valid." },
        { status: 400 }
      );
    }

    // Mencegah Super Admin menghapus akunnya sendiri
    if (targetUserId === user.id) {
      return NextResponse.json(
        { message: "Anda tidak dapat menghapus akun sendiri." },
        { status: 400 }
      );
    }

    // Ambil seluruh role administrator yang dituju
    const { data: targetRoles, error: targetRoleError } =
      await adminClient
        .from("user_roles")
        .select("role")
        .eq("user_id", targetUserId);

    if (targetRoleError) {
      throw targetRoleError;
    }

    if (!targetRoles || targetRoles.length === 0) {
      return NextResponse.json(
        { message: "Administrator tidak ditemukan." },
        { status: 404 }
      );
    }

    // Tidak mengizinkan penghapusan Super Admin
    if (targetRoles.some((item) => item.role === "super_admin")) {
      return NextResponse.json(
        { message: "Akun Super Admin tidak dapat dihapus melalui halaman ini." },
        { status: 403 }
      );
    }

    // Pastikan target memang memiliki role admin
    const isAdmin = targetRoles.some(
      (item) => item.role === "admin"
    );

    if (!isAdmin) {
      return NextResponse.json(
        { message: "Akun tersebut bukan administrator." },
        { status: 404 }
      );
    }

    // Jika akun juga merupakan anggota, pertahankan akun Auth
    const isMember = targetRoles.some(
      (item) => item.role === "member"
    );

    if (isMember) {
      const { error: deleteRoleError } = await adminClient
        .from("user_roles")
        .delete()
        .eq("user_id", targetUserId)
        .eq("role", "admin");

      if (deleteRoleError) {
        throw deleteRoleError;
      }

      return NextResponse.json({
        success: true,
        message: "Hak akses administrator berhasil dihapus. Akun anggota tetap dipertahankan.",
      });
    }

    // Jika hanya memiliki role admin, hapus akun Auth
    const { error: deleteUserError } =
      await adminClient.auth.admin.deleteUser(targetUserId);

    if (deleteUserError) {
      throw deleteUserError;
    }

    return NextResponse.json({
      success: true,
      message: "Administrator dan akun login berhasil dihapus.",
    });
  } catch (error) {
    console.error("Gagal menghapus administrator:", error);

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat menghapus administrator.",
      },
      { status: 500 }
    );
  }
}
