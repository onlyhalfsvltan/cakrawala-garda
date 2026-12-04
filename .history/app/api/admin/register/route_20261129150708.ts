
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    // 1. Validasi asal permintaan untuk perlindungan CSRF
    const origin = request.headers.get("origin");
    const requestOrigin = new URL(request.url).origin;

    if (!origin || origin !== requestOrigin) {
      return NextResponse.json(
        { message: "Permintaan tidak diizinkan." },
        { status: 403 }
      );
    }

    // 2. Periksa sesi pengguna
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user || !user.email) {
      return NextResponse.json(
        { message: "Sesi Super Admin tidak ditemukan. Silakan login kembali." },
        { status: 401 }
      );
    }

    // 3. Pastikan pengguna adalah Super Admin
    const { data: superAdminRole, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "super_admin")
      .maybeSingle();

    if (roleError || !superAdminRole) {
      return NextResponse.json(
        { message: "Hanya Super Admin yang dapat membuat administrator baru." },
        { status: 403 }
      );
    }

    // 4. Baca dan validasi data
    const body = await request.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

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

    if (!name || !email || !password || !currentPassword) {
      return NextResponse.json(
        { message: "Semua kolom wajib diisi." },
        { status: 400 }
      );
    }

    if (name.length > 100 || email.length > 254) {
      return NextResponse.json(
        { message: "Nama atau email terlalu panjang." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { message: "Format email tidak valid." },
        { status: 400 }
      );
    }

    // 5. Validasi kekuatan password administrator baru
    if (password.length < 12) {
      return NextResponse.json(
        { message: "Password minimal 12 karakter." },
        { status: 400 }
      );
    }

    if (!/[A-Z]/.test(password)) {
      return NextResponse.json(
        { message: "Password wajib memiliki minimal 1 huruf besar." },
        { status: 400 }
      );
    }

    if (!/[a-z]/.test(password)) {
      return NextResponse.json(
        { message: "Password wajib memiliki minimal 1 huruf kecil." },
        { status: 400 }
      );
    }

    if (!/[0-9]/.test(password)) {
      return NextResponse.json(
        { message: "Password wajib memiliki minimal 1 angka." },
        { status: 400 }
      );
    }

    if (!/[^A-Za-z0-9\s]/.test(password)) {
      return NextResponse.json(
        { message: "Password wajib memiliki minimal 1 simbol." },
        { status: 400 }
      );
    }

    if (confirmation !== "BUAT ADMIN") {
      return NextResponse.json(
        { message: "Konfirmasi pembuatan admin tidak sesuai." },
        { status: 400 }
      );
    }

    if (email === user.email.toLowerCase()) {
      return NextResponse.json(
        {
          message:
            "Email tersebut merupakan email Super Admin yang sedang digunakan.",
        },
        { status: 400 }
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
      return NextResponse.json(
        { message: "Password Super Admin saat ini tidak benar." },
        { status: 401 }
      );
    }

    // 7. Buat akun baru menggunakan Supabase Admin API
    const adminClient = createAdminClient();

    const { data: newUser, error: createError } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: name,
        },
      });

    if (createError || !newUser.user) {
      return NextResponse.json(
        {
          message:
            createError?.message || "Gagal membuat akun administrator.",
        },
        { status: 400 }
      );
    }

    // 8. Berikan role admin kepada akun baru
    const { error: insertRoleError } = await adminClient
      .from("user_roles")
      .upsert(
        {
          user_id: newUser.user.id,
          role: "admin",
        },
        {
          onConflict: "user_id,role",
          ignoreDuplicates: true,
        }
      );

    // 9. Hapus akun jika pemberian role gagal
    if (insertRoleError) {
      console.error("Gagal memasukkan role admin:", {
        message: insertRoleError.message,
        code: insertRoleError.code,
        details: insertRoleError.details,
        hint: insertRoleError.hint,
      });

      const { error: deleteError } =
        await adminClient.auth.admin.deleteUser(newUser.user.id);

      if (deleteError) {
        console.error("Gagal menghapus akun baru:", deleteError);
      }

      return NextResponse.json(
        { message: "Gagal memberikan hak akses administrator." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Akun administrator berhasil dibuat." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin registration error:", error);

    return NextResponse.json(
      { message: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
