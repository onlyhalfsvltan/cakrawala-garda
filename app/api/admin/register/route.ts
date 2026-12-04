
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

async function deleteCreatedUser(
  adminClient: ReturnType<typeof createAdminClient>,
  userId: string
) {
  const { error } = await adminClient.auth.admin.deleteUser(userId);

  if (error) {
    console.error("Gagal membersihkan akun administrator baru:", {
      userId,
      message: error.message,
      code: error.code,
    });
  }
}

export async function POST(request: Request) {
  let createdUserId: string | null = null;
  let adminClient: ReturnType<typeof createAdminClient> | null = null;

  try {
    // 1. Validasi asal request untuk perlindungan CSRF
    const origin = request.headers.get("origin");
    const requestOrigin = new URL(request.url).origin;

    if (!origin || origin !== requestOrigin) {
      return jsonError("Permintaan tidak diizinkan.", 403);
    }

    // Pastikan request menggunakan JSON
    if (!request.headers.get("content-type")?.includes("application/json")) {
      return jsonError("Format permintaan tidak valid.", 415);
    }

    // 2. Verifikasi sesi pengguna
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user || !user.email) {
      return jsonError(
        "Sesi Super Admin tidak ditemukan. Silakan login kembali.",
        401
      );
    }

    // 3. Pastikan pengguna memiliki role Super Admin
    const { data: superAdminRole, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "super_admin")
      .maybeSingle();

    if (roleError) {
      console.error("Gagal memverifikasi role Super Admin:", roleError);
      return jsonError("Gagal memverifikasi hak akses administrator.", 500);
    }

    if (!superAdminRole) {
      return jsonError(
        "Hanya Super Admin yang dapat membuat administrator baru.",
        403
      );
    }

    // 4. Baca dan validasi body
    let body: Record<string, unknown>;

    try {
      const parsedBody: unknown = await request.json();

      if (
        !parsedBody ||
        typeof parsedBody !== "object" ||
        Array.isArray(parsedBody)
      ) {
        return jsonError("Data permintaan tidak valid.", 400);
      }

      body = parsedBody as Record<string, unknown>;
    } catch {
      return jsonError("Format JSON tidak valid.", 400);
    }

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const rawPhone =
      typeof body.phone === "string" ? body.phone.trim() : "";

    const phone = rawPhone.replace(/[\s()-]/g, "");

    const address =
      typeof body.address === "string" ? body.address.trim() : "";

    const password =
      typeof body.password === "string" ? body.password : "";

    const currentPassword =
      typeof body.currentPassword === "string"
        ? body.currentPassword
        : "";

    const confirmation =
      typeof body.confirmation === "string"
        ? body.confirmation.trim()
        : "";

    if (
      !name ||
      !email ||
      !phone ||
      !address ||
      !password ||
      !currentPassword
    ) {
      return jsonError("Semua kolom wajib diisi.", 400);
    }

    if (
      name.length > 100 ||
      email.length > 254 ||
      address.length > 500
    ) {
      return jsonError(
        "Nama, email, atau alamat terlalu panjang.",
        400
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonError("Format email tidak valid.", 400);
    }

    if (!/^\+?[0-9]{9,15}$/.test(phone)) {
      return jsonError(
        "Format nomor handphone tidak valid. Masukkan 9–15 digit.",
        400
      );
    }

    if (address.length < 10) {
      return jsonError(
        "Alamat lengkap minimal 10 karakter.",
        400
      );
    }

    // 5. Validasi kekuatan password administrator baru
    if (password.length < 12 || password.length > 128) {
      return jsonError(
        "Password harus memiliki panjang 12–128 karakter.",
        400
      );
    }

    if (!/[A-Z]/.test(password)) {
      return jsonError(
        "Password wajib memiliki minimal 1 huruf besar.",
        400
      );
    }

    if (!/[a-z]/.test(password)) {
      return jsonError(
        "Password wajib memiliki minimal 1 huruf kecil.",
        400
      );
    }

    if (!/[0-9]/.test(password)) {
      return jsonError(
        "Password wajib memiliki minimal 1 angka.",
        400
      );
    }

    if (!/[^A-Za-z0-9\s]/.test(password)) {
      return jsonError(
        "Password wajib memiliki minimal 1 simbol.",
        400
      );
    }

    if (confirmation !== "BUAT ADMIN") {
      return jsonError(
        "Konfirmasi pembuatan admin tidak sesuai.",
        400
      );
    }

    if (email === user.email.toLowerCase()) {
      return jsonError(
        "Email tersebut merupakan email Super Admin yang sedang digunakan.",
        400
      );
    }

    // 6. Verifikasi ulang password Super Admin
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publishableKey =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !publishableKey) {
      throw new Error("Konfigurasi Supabase belum lengkap.");
    }

    const verificationClient = createSupabaseClient(
      supabaseUrl,
      publishableKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const { data: verified, error: verificationError } =
      await verificationClient.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });

    if (
      verificationError ||
      !verified.user ||
      verified.user.id !== user.id
    ) {
      return jsonError(
        "Password Super Admin saat ini tidak benar.",
        401
      );
    }

    // 7. Buat akun menggunakan Supabase Admin API
    adminClient = createAdminClient();

    const { data: newUser, error: createError } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: name,
          phone,
          address,
          account_type: "admin",
        },
      });

    if (createError || !newUser.user) {
      console.error("Gagal membuat akun administrator:", {
        message: createError?.message,
        code: createError?.code,
      });

      return jsonError(
        "Gagal membuat akun administrator. Pastikan email belum digunakan.",
        400
      );
    }

    createdUserId = newUser.user.id;

    // 8. Simpan atau perbarui profil administrator
    // Trigger handle_new_user() tetap berjalan seperti sebelumnya.
    const { error: profileError } = await adminClient
      .from("profiles")
      .upsert(
        {
          id: newUser.user.id,
          full_name: name,
          phone,
          address,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "id",
        }
      );

    if (profileError) {
      console.error("Gagal menyimpan profil administrator:", {
        message: profileError.message,
        code: profileError.code,
      });

      await deleteCreatedUser(adminClient, newUser.user.id);
      createdUserId = null;

      return jsonError(
        "Gagal menyimpan data profil administrator.",
        500
      );
    }

    // 9. Berikan role admin kepada akun baru
    const { error: insertRoleError } = await adminClient
      .from("user_roles")
      .insert({
        user_id: newUser.user.id,
        role: "admin",
      });

    if (insertRoleError) {
      console.error("Gagal memberikan role administrator:", {
        message: insertRoleError.message,
        code: insertRoleError.code,
        details: insertRoleError.details,
      });

      await deleteCreatedUser(adminClient, newUser.user.id);
      createdUserId = null;

      return jsonError(
        "Gagal memberikan hak akses administrator.",
        500
      );
    }

    // 10. Sukses
    createdUserId = null;

    return NextResponse.json(
      {
        message: "Akun administrator berhasil dibuat.",
        userId: newUser.user.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin registration error:", error);

    // Pembersihan akun jika terjadi error setelah akun berhasil dibuat
    if (createdUserId && adminClient) {
      await deleteCreatedUser(adminClient, createdUserId);
    }

    return jsonError(
      "Terjadi kesalahan pada server.",
      500
    );
  }
}
