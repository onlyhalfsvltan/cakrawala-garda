
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// =====================================================
// KONFIGURASI
// =====================================================

const BUCKET_NAME = "content-images";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

type AllowedMimeType = keyof typeof ALLOWED_TYPES;

// =====================================================
// HELPER: RESPONSE ERROR
// =====================================================

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { error: message, message },
    { status }
  );
}

// =====================================================
// HELPER: VERIFIKASI ADMIN
// =====================================================

async function verifyAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      error: errorResponse(
        "Sesi login tidak ditemukan. Silakan login kembali.",
        401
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
      error: errorResponse(
        "Gagal memverifikasi hak akses administrator.",
        500
      ),
    };
  }

  if (!roles || roles.length === 0) {
    return {
      error: errorResponse(
        "Anda tidak memiliki akses administrator.",
        403
      ),
    };
  }

  return { user };
}

// =====================================================
// HELPER: VALIDASI SIGNATURE GAMBAR
// =====================================================

function validateImageSignature(
  bytes: Uint8Array,
  mimeType: AllowedMimeType
) {
  if (mimeType === "image/jpeg") {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (mimeType === "image/webp") {
    return (
      bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
    );
  }

  return false;
}

// =====================================================
// HELPER: MENGAMBIL PATH FOTO LAMA
// Hanya mengizinkan penghapusan avatar milik user sendiri.
// =====================================================

function getOldAvatarPath(
  avatarUrl: string | null,
  userId: string
): string | null {
  if (!avatarUrl) return null;

  try {
    const url = new URL(avatarUrl);

    const marker =
      `/storage/v1/object/public/${BUCKET_NAME}/`;

    const markerIndex = url.pathname.indexOf(marker);

    if (markerIndex === -1) return null;

    const storagePath = decodeURIComponent(
      url.pathname.slice(markerIndex + marker.length)
    );

    const ownFolder = `avatars/${userId}/`;

    if (!storagePath.startsWith(ownFolder)) {
      return null;
    }

    return storagePath;
  } catch {
    return null;
  }
}

// =====================================================
// GET: MENGAMBIL PROFIL ADMINISTRATOR
// =====================================================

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

      return errorResponse(
        "Gagal mengambil data profil administrator.",
        500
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
      email: user.email ?? "",
    });
  } catch (error) {
    console.error("Admin profile GET error:", error);

    return errorResponse(
      "Terjadi kesalahan saat mengambil profil administrator.",
      500
    );
  }
}

// =====================================================
// PATCH: MEMPERBARUI INFORMASI PROFIL ADMIN
// =====================================================

export async function PATCH(request: Request) {
  try {
    const verification = await verifyAdmin();

    if ("error" in verification) {
      return verification.error;
    }

    const { user } = verification;

    const contentType = request.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      return errorResponse(
        "Format request tidak valid.",
        415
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

    if (!full_name) {
      return errorResponse(
        "Nama lengkap wajib diisi.",
        400
      );
    }

    if (full_name.length > 150) {
      return errorResponse(
        "Nama lengkap maksimal 150 karakter.",
        400
      );
    }

    if (phone.length > 30) {
      return errorResponse(
        "Nomor telepon maksimal 30 karakter.",
        400
      );
    }

    if (address.length > 1000) {
      return errorResponse(
        "Alamat maksimal 1000 karakter.",
        400
      );
    }

    if (occupation.length > 150) {
      return errorResponse(
        "Pekerjaan maksimal 150 karakter.",
        400
      );
    }

    if (birth_date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(birth_date)) {
        return errorResponse(
          "Format tanggal lahir tidak valid.",
          400
        );
      }

      const parsedDate = new Date(`${birth_date}T00:00:00`);

      if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== birth_date
      ) {
        return errorResponse(
          "Tanggal lahir tidak valid.",
          400
        );
      }

      if (parsedDate > new Date()) {
        return errorResponse(
          "Tanggal lahir tidak boleh di masa depan.",
          400
        );
      }
    }

    const adminClient = createAdminClient();

    // Ambil avatar lama agar tidak terhapus saat mengedit data profil.
    const { data: existingProfile, error: existingError } =
      await adminClient
        .from("profiles")
        .select("avatar_url")
        .eq("id", user.id)
        .maybeSingle();

    if (existingError) {
      console.error("Get existing avatar error:", existingError);

      return errorResponse(
        "Gagal mengambil data profil sebelumnya.",
        500
      );
    }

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
          avatar_url: existingProfile?.avatar_url ?? null,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "id",
        }
      );

    if (error) {
      console.error("Admin profile PATCH error:", error);

      return errorResponse(
        "Gagal menyimpan perubahan profil administrator.",
        500
      );
    }

    return NextResponse.json({
      message: "Profil administrator berhasil diperbarui.",
    });
  } catch (error) {
    console.error("Admin profile PATCH error:", error);

    return errorResponse(
      "Terjadi kesalahan saat memperbarui profil administrator.",
      500
    );
  }
}

// =====================================================
// POST: UPLOAD / GANTI FOTO PROFIL ADMIN
// =====================================================

export async function POST(request: Request) {
  try {
    const verification = await verifyAdmin();

    if ("error" in verification) {
      return verification.error;
    }

    const { user } = verification;

    // Membaca file dari FormData.
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return errorResponse(
        "Silakan pilih foto profil terlebih dahulu.",
        400
      );
    }

    if (file.size === 0) {
      return errorResponse(
        "File foto kosong.",
        400
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return errorResponse(
        "Ukuran foto maksimal 5 MB.",
        400
      );
    }

    if (
      !Object.prototype.hasOwnProperty.call(
        ALLOWED_TYPES,
        file.type
      )
    ) {
      return errorResponse(
        "Format foto harus JPG, PNG, atau WebP.",
        400
      );
    }

    const mimeType = file.type as AllowedMimeType;
    const extension = ALLOWED_TYPES[mimeType];

    const bytes = new Uint8Array(await file.arrayBuffer());

    if (!validateImageSignature(bytes, mimeType)) {
      return errorResponse(
        "Isi file tidak sesuai dengan format gambar.",
        400
      );
    }

    const adminClient = createAdminClient();

    // Ambil profil dan foto lama.
    const { data: existingProfile, error: profileError } =
      await adminClient
        .from("profiles")
        .select("full_name, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

    if (profileError) {
      console.error("Get profile before upload error:", profileError);

      return errorResponse(
        "Gagal mengambil data profil administrator.",
        500
      );
    }

    // Buat nama file unik agar tidak menimpa foto sebelumnya.
    const filePath =
      `avatars/${user.id}/${crypto.randomUUID()}.${extension}`;

    // Upload ke Supabase Storage.
    const { error: uploadError } = await adminClient.storage
      .from(BUCKET_NAME)
      .upload(filePath, bytes, {
        contentType: mimeType,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Avatar upload error:", uploadError);

      return errorResponse(
        "Gagal mengunggah foto profil. Periksa bucket Storage Anda.",
        500
      );
    }

    // Ambil URL publik foto baru.
    const {
      data: { publicUrl },
    } = adminClient.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    // Simpan URL foto ke tabel profiles.
    const { error: updateError } = await adminClient
      .from("profiles")
      .upsert(
        {
          id: user.id,
          full_name:
            existingProfile?.full_name ||
            user.user_metadata?.full_name ||
            "Admin",
          avatar_url: publicUrl,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "id",
        }
      );

    // Jika penyimpanan URL gagal, hapus file baru.
    if (updateError) {
      console.error("Avatar profile update error:", updateError);

      await adminClient.storage
        .from(BUCKET_NAME)
        .remove([filePath]);

      return errorResponse(
        "Foto berhasil diunggah, tetapi gagal menyimpan data profil.",
        500
      );
    }

    // Hapus foto lama jika memang berada di folder avatar user ini.
    const oldAvatarPath = getOldAvatarPath(
      existingProfile?.avatar_url ?? null,
      user.id
    );

    if (oldAvatarPath && oldAvatarPath !== filePath) {
      const { error: deleteError } = await adminClient.storage
        .from(BUCKET_NAME)
        .remove([oldAvatarPath]);

      if (deleteError) {
        console.error("Old avatar deletion error:", deleteError);
      }
    }

    return NextResponse.json({
      message: "Foto profil berhasil diperbarui.",
      avatar_url: publicUrl,
    });
  } catch (error) {
    console.error("Admin avatar upload error:", error);

    return errorResponse(
      "Terjadi kesalahan saat mengunggah foto profil.",
      500
    );
  }
}
