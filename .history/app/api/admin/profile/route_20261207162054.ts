
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Memastikan pengguna adalah administrator yang sedang login
async function verifyAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      error: NextResponse.json(
        { message: "Sesi login tidak ditemukan. Silakan login kembali." },
        { status: 401 }
      ),
    };
  }

  const { data: roles, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["admin", "super_admin"]);

  if (roleError) {
    console.error("Admin role verification error:", roleError);

    return {
      error: NextResponse.json(
        { message: "Gagal memverifikasi hak akses administrator." },
        { status: 500 }
      ),
    };
  }

  if (!roles || roles.length === 0) {
    return {
      error: NextResponse.json(
        { message: "Anda tidak memiliki akses administrator." },
        { status: 403 }
      ),
    };
  }

  return { user };
}

// GET: Mengambil profil administrator
export async function GET() {
  try {
    const verification = await verifyAdmin();

    if ("error" in verification) {
      return verification.error;
    }

    const { user } = verification;
    const adminClient = createAdminClient();

    const { data: profile, error } = await adminClient
      .from("profiles")
      .select(
        "id, full_name, phone, avatar_url, address, occupation, birth_date"
      )
      .eq("id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Admin profile GET error:", error);

      return NextResponse.json(
        { message: "Gagal mengambil data profil administrator." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      profile: {
        id: user.id,
        email: user.email ?? "",
        full_name:
          profile?.full_name ||
          user.user_metadata?.full_name ||
          "",
        phone: profile?.phone ?? "",
        avatar_url: profile?.avatar_url ?? null,
        address: profile?.address ?? "",
        occupation: profile?.occupation ?? "",
        birth_date: profile?.birth_date ?? "",
      },
    });
  } catch (error) {
    console.error("Admin profile GET error:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan saat mengambil profil administrator." },
      { status: 500 }
    );
  }
}

// PATCH: Memperbarui profil administrator
export async function PATCH(request: Request) {
  try {
    const verification = await verifyAdmin();

    if ("error" in verification) {
      return verification.error;
    }

    const { user } = verification;

    // Memastikan request menggunakan JSON
    const contentType = request.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      return NextResponse.json(
        { message: "Format request tidak valid." },
        { status: 415 }
      );
    }

    const body = await request.json();

    const full_name =
      typeof body.full_name === "string"
        ? body.full_name.trim()
        : "";

    const phone =
      typeof body.phone === "string"
        ? body.phone.trim()
        : "";

    const address =
      typeof body.address === "string"
        ? body.address.trim()
        : "";

    const occupation =
      typeof body.occupation === "string"
        ? body.occupation.trim()
        : "";

    const birth_date =
      typeof body.birth_date === "string"
        ? body.birth_date.trim()
        : "";

    // Validasi nama
    if (!full_name) {
      return NextResponse.json(
        { message: "Nama lengkap wajib diisi." },
        { status: 400 }
      );
    }

    if (full_name.length > 150) {
      return NextResponse.json(
        { message: "Nama lengkap maksimal 150 karakter." },
        { status: 400 }
      );
    }

    // Validasi nomor telepon
    if (phone.length > 30) {
      return NextResponse.json(
        { message: "Nomor telepon maksimal 30 karakter." },
        { status: 400 }
      );
    }

    // Validasi alamat
    if (address.length > 1000) {
      return NextResponse.json(
        { message: "Alamat maksimal 1000 karakter." },
        { status: 400 }
      );
    }

    // Validasi pekerjaan
    if (occupation.length > 150) {
      return NextResponse.json(
        { message: "Pekerjaan maksimal 150 karakter." },
        { status: 400 }
      );
    }

    // Validasi tanggal lahir
    if (birth_date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(birth_date)) {
        return NextResponse.json(
          { message: "Format tanggal lahir tidak valid." },
          { status: 400 }
        );
      }

      const parsedDate = new Date(`${birth_date}T00:00:00`);

      if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== birth_date
      ) {
        return NextResponse.json(
          { message: "Tanggal lahir tidak valid." },
          { status: 400 }
        );
      }

      if (parsedDate > new Date()) {
        return NextResponse.json(
          { message: "Tanggal lahir tidak boleh di masa depan." },
          { status: 400 }
        );
      }
    }

    const adminClient = createAdminClient();

    const { error } = await adminClient
      .from("profiles")
      .upsert(
        {
          id: user.id,
          full_name,
          phone: phone || null,
          address: address || null,
          occupation: occupation || null,
          birth_date: birth_date || null,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "id",
        }
      );

    if (error) {
      console.error("Admin profile PATCH error:", error);

      return NextResponse.json(
        { message: "Gagal menyimpan perubahan profil administrator." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Profil administrator berhasil diperbarui.",
    });
  } catch (error) {
    console.error("Admin profile PATCH error:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan saat memperbarui profil administrator." },
      { status: 500 }
    );
  }
}
