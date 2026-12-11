
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const MEMBER_STATUSES = ["pending", "approved", "rejected"] as const;

type MemberStatus = (typeof MEMBER_STATUSES)[number];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CV_BUCKET = "member-cvs";
const KTP_BUCKET = "member-ktps";
const SIGNED_URL_EXPIRY = 300;
const MAX_ADMIN_NOTES_LENGTH = 2000;

function jsonError(error: string, status: number) {
  return NextResponse.json(
    { error },
    {
      status,
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
      },
    }
  );
}

function jsonSuccess(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
    },
  });
}

// ==================================================
// Verifikasi sesi dan hak akses administrator
// ==================================================
async function verifyAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      user: null,
      response: jsonError(
        "Silakan login sebagai administrator.",
        401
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
    console.error(
      "Gagal memverifikasi role administrator:",
      roleError
    );

    return {
      user: null,
      response: jsonError(
        "Gagal memverifikasi hak akses administrator.",
        500
      ),
    };
  }

  if (!adminRole) {
    return {
      user: null,
      response: jsonError(
        "Kamu tidak memiliki akses administrator.",
        403
      ),
    };
  }

  return {
    user,
    response: null,
  };
}

// ==================================================
// Verifikasi asal permintaan untuk PATCH dan DELETE
// ==================================================
function verifyRequestOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const requestOrigin = new URL(request.url).origin;

  if (!origin || origin !== requestOrigin) {
    return jsonError("Permintaan tidak diizinkan.", 403);
  }

  return null;
}

// ==================================================
// Verifikasi Content-Type JSON
// ==================================================
function verifyJsonContentType(request: Request) {
  const contentType = request.headers.get("content-type");

  if (!contentType?.toLowerCase().includes("application/json")) {
    return jsonError("Format permintaan tidak valid.", 415);
  }

  return null;
}

// ==================================================
// Membaca dan memvalidasi JSON
// ==================================================
async function parseJsonBody(
  request: Request
): Promise<
  | { body: Record<string, unknown>; response: null }
  | { body: null; response: NextResponse }
> {
  try {
    const parsedBody: unknown = await request.json();

    if (
      !parsedBody ||
      typeof parsedBody !== "object" ||
      Array.isArray(parsedBody)
    ) {
      return {
        body: null,
        response: jsonError("Data permintaan tidak valid.", 400),
      };
    }

    return {
      body: parsedBody as Record<string, unknown>,
      response: null,
    };
  } catch {
    return {
      body: null,
      response: jsonError("Format JSON tidak valid.", 400),
    };
  }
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
        education,
        institution,
        cv_url,
        ktp_url,
        status,
        admin_notes,
        reviewed_at,
        approved_at,
        created_at
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Gagal mengambil pendaftaran:", error);

      return jsonError(
        "Gagal mengambil data anggota.",
        500
      );
    }

    // Mengambil email pengguna dari Supabase Auth.
    const emailByUserId = new Map<string, string>();

    let page = 1;
    const perPage = 1000;

    while (true) {
      const { data, error: usersError } =
        await supabaseAdmin.auth.admin.listUsers({
          page,
          perPage,
        });

      if (usersError) {
        console.error(
          "Gagal mengambil email pengguna:",
          usersError
        );

        return jsonError(
          "Gagal mengambil informasi email anggota.",
          500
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

    // Membuat signed URL untuk CV dan KTP.
    const members = await Promise.all(
      (applications ?? []).map(async (application) => {
        let cvUrl: string | null = null;
        let ktpUrl: string | null = null;

        if (application.cv_url) {
          const {
            data: signedUrlData,
            error: signedUrlError,
          } = await supabaseAdmin.storage
            .from(CV_BUCKET)
            .createSignedUrl(
              application.cv_url,
              SIGNED_URL_EXPIRY
            );

          if (signedUrlError) {
            console.error(
              `Gagal membuat signed URL CV anggota ${application.user_id}:`,
              signedUrlError
            );
          } else {
            cvUrl = signedUrlData.signedUrl;
          }
        }

        if (application.ktp_url) {
          const {
            data: signedUrlData,
            error: signedUrlError,
          } = await supabaseAdmin.storage
            .from(KTP_BUCKET)
            .createSignedUrl(
              application.ktp_url,
              SIGNED_URL_EXPIRY,
              {
                download: "ktp",
              }
            );

          if (signedUrlError) {
            console.error(
              `Gagal membuat signed URL KTP anggota ${application.user_id}:`,
              signedUrlError
            );
          } else {
            ktpUrl = signedUrlData.signedUrl;
          }
        }

        return {
          id: application.id,
          userId: application.user_id,
          name: application.full_name,
          email:
            emailByUserId.get(application.user_id) ?? "",
          phone: application.phone ?? "",
          address: application.address ?? "",
          reason: application.reason,
          education: application.education ?? "",
          institution: application.institution ?? "",
          cvUrl,
          ktpUrl,
          status: application.status,
          adminNotes: application.admin_notes,
          reviewedAt: application.reviewed_at,
          joinDate: application.created_at,
        };
      })
    );

    return jsonSuccess({ members });
  } catch (error) {
    console.error("Admin anggota GET error:", error);

    return jsonError(
      "Terjadi kesalahan pada server.",
      500
    );
  }
}

// ==================================================
// PATCH: Mengubah status pendaftaran anggota
// ==================================================
export async function PATCH(request: Request) {
  try {
    const originError = verifyRequestOrigin(request);

    if (originError) return originError;

    const contentTypeError = verifyJsonContentType(request);

    if (contentTypeError) return contentTypeError;

    const { user, response } = await verifyAdmin();

    if (response) return response;

    if (!user) {
      return jsonError("Unauthorized.", 401);
    }

    const { body, response: bodyError } =
      await parseJsonBody(request);

    if (bodyError || !body) {
      return bodyError!;
    }

    const id =
      typeof body.id === "string"
        ? body.id.trim()
        : "";

    const status = body.status;

    if (!UUID_REGEX.test(id)) {
      return jsonError(
        "ID pengajuan tidak valid.",
        400
      );
    }

    if (
      typeof status !== "string" ||
      !MEMBER_STATUSES.includes(status as MemberStatus)
    ) {
      return jsonError(
        "Status perubahan anggota tidak valid.",
        400
      );
    }

    let adminNotes = "";

    if (
      body.admin_notes !== undefined &&
      body.admin_notes !== null
    ) {
      if (typeof body.admin_notes !== "string") {
        return jsonError(
          "Format catatan administrator tidak valid.",
          400
        );
      }

      adminNotes = body.admin_notes.trim();
    }

    if (adminNotes.length > MAX_ADMIN_NOTES_LENGTH) {
      return jsonError(
        `Catatan administrator maksimal ${MAX_ADMIN_NOTES_LENGTH} karakter.`,
        400
      );
    }

    const supabaseAdmin = createAdminClient();

    // Memperbarui status dan profil melalui satu transaksi database.
    const { data, error } = await supabaseAdmin.rpc(
      "admin_review_membership_application",
      {
        p_id: id,
        p_status: status,
        p_admin_notes: adminNotes || null,
        p_reviewed_by: user.id,
      }
    );

    if (error) {
      console.error(
        "Gagal memproses perubahan status anggota:",
        error
      );

      if (
        error.message?.includes(
          "Profil anggota tidak ditemukan"
        )
      ) {
        return jsonError(
          "Profil anggota tidak ditemukan. Status pengajuan tidak diubah.",
          409
        );
      }

      if (
        error.message?.includes(
          "Status pengajuan tidak valid"
        )
      ) {
        return jsonError(
          "Status perubahan anggota tidak valid.",
          400
        );
      }

      return jsonError(
        "Gagal memperbarui status anggota.",
        500
      );
    }

    if (!data) {
      return jsonError(
        "Data pendaftaran anggota tidak ditemukan.",
        404
      );
    }

    return jsonSuccess({
      message: "Status anggota berhasil diperbarui.",
      member: data,
    });
  } catch (error) {
    console.error("Admin anggota PATCH error:", error);

    return jsonError(
      "Terjadi kesalahan pada server.",
      500
    );
  }
}

// ==================================================
// DELETE: Menghapus pendaftaran anggota yang ditolak
// ==================================================
export async function DELETE(request: Request) {
  try {
    const originError = verifyRequestOrigin(request);

    if (originError) return originError;

    const contentTypeError = verifyJsonContentType(request);

    if (contentTypeError) return contentTypeError;

    const { response } = await verifyAdmin();

    if (response) return response;

    const { body, response: bodyError } =
      await parseJsonBody(request);

    if (bodyError || !body) {
      return bodyError!;
    }

    const id =
      typeof body.id === "string"
        ? body.id.trim()
        : "";

    if (!UUID_REGEX.test(id)) {
      return jsonError(
        "ID pendaftaran tidak valid.",
        400
      );
    }

    const supabaseAdmin = createAdminClient();

    // Hanya menghapus pendaftaran berstatus rejected.
    const {
      data: deletedMember,
      error: deleteError,
    } = await supabaseAdmin
      .from("membership_applications")
      .delete()
      .eq("id", id)
      .eq("status", "rejected")
      .select("id, user_id, full_name, cv_url, ktp_url")
      .maybeSingle();

    if (deleteError) {
      console.error(
        "Gagal menghapus data pendaftaran anggota:",
        deleteError
      );

      return jsonError(
        "Gagal menghapus data pendaftaran anggota.",
        500
      );
    }

    if (!deletedMember) {
      return jsonError(
        "Data tidak ditemukan atau status anggota bukan Ditolak.",
        404
      );
    }

    // Menghapus file CV dan KTP jika tersedia.
    const cleanupWarnings: string[] = [];

    if (deletedMember.cv_url) {
      const { error: cvStorageError } =
        await supabaseAdmin.storage
          .from(CV_BUCKET)
          .remove([deletedMember.cv_url]);

      if (cvStorageError) {
        console.error(
          "Gagal menghapus file CV:",
          cvStorageError
        );

        cleanupWarnings.push(
          "File CV belum berhasil dihapus dari penyimpanan."
        );
      }
    }

    if (deletedMember.ktp_url) {
      const { error: ktpStorageError } =
        await supabaseAdmin.storage
          .from(KTP_BUCKET)
          .remove([deletedMember.ktp_url]);

      if (ktpStorageError) {
        console.error(
          "Gagal menghapus file KTP:",
          ktpStorageError
        );

        cleanupWarnings.push(
          "File KTP belum berhasil dihapus dari penyimpanan."
        );
      }
    }

    return jsonSuccess({
      message: "Data pendaftaran anggota berhasil dihapus.",
      deletedMember: {
        id: deletedMember.id,
        userId: deletedMember.user_id,
        name: deletedMember.full_name,
      },
      warning:
        cleanupWarnings.length > 0
          ? `Data pendaftaran berhasil dihapus, tetapi ${cleanupWarnings.join(" ")}`
          : null,
    });
  } catch (error) {
    console.error("Admin anggota DELETE error:", error);

    return jsonError(
      "Terjadi kesalahan pada server.",
      500
    );
  }
}
