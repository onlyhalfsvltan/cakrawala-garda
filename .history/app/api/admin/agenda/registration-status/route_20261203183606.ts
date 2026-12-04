
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendRegistrationStatusEmail } from "@/lib/resend";

const ALLOWED_STATUSES = [
  "pending",
  "approved",
  "rejected",
] as const;

type RegistrationStatus =
  (typeof ALLOWED_STATUSES)[number];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function jsonError(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: NextRequest) {
  try {
    // 1. Pemeriksaan asal permintaan
    const origin = request.headers.get("origin");
    const requestOrigin = new URL(request.url).origin;

    if (!origin || origin !== requestOrigin) {
      return jsonError("Permintaan tidak diizinkan.", 403);
    }

    // 2. Pastikan request menggunakan JSON
    if (
      !request.headers
        .get("content-type")
        ?.includes("application/json")
    ) {
      return jsonError("Format permintaan tidak valid.", 415);
    }

    // 3. Verifikasi sesi admin
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return jsonError("Silakan login kembali.", 401);
    }

    // 4. Verifikasi role admin
    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .in("role", ["admin", "super_admin"])
      .limit(1)
      .maybeSingle();

    if (roleError) {
      console.error("Gagal memverifikasi role admin:", roleError);
      return jsonError(
        "Gagal memverifikasi hak akses administrator.",
        500
      );
    }

    if (!roleData) {
      return jsonError(
        "Anda tidak memiliki akses admin.",
        403
      );
    }

    // 5. Membaca dan memvalidasi JSON
    let body: Record<string, unknown>;

    try {
      const parsedBody: unknown = await request.json();

      if (
        !parsedBody ||
        typeof parsedBody !== "object" ||
        Array.isArray(parsedBody)
      ) {
        return jsonError(
          "Data permintaan tidak valid.",
          400
        );
      }

      body = parsedBody as Record<string, unknown>;
    } catch {
      return jsonError("Format JSON tidak valid.", 400);
    }

    const registrationId =
      typeof body.registrationId === "string"
        ? body.registrationId.trim()
        : "";

    const status = body.status;

    if (!UUID_REGEX.test(registrationId)) {
      return jsonError(
        "ID pendaftaran tidak valid.",
        400
      );
    }

    if (
      typeof status !== "string" ||
      !ALLOWED_STATUSES.includes(
        status as RegistrationStatus
      )
    ) {
      return jsonError(
        "Status pendaftaran tidak valid.",
        400
      );
    }

    let adminNotes = "";

    if (body.adminNotes !== undefined && body.adminNotes !== null) {
      if (typeof body.adminNotes !== "string") {
        return jsonError(
          "Format catatan administrator tidak valid.",
          400
        );
      }

      adminNotes = body.adminNotes.trim();
    }

    if (adminNotes.length > 2000) {
      return jsonError(
        "Catatan administrator maksimal 2000 karakter.",
        400
      );
    }

    const registrationStatus = status as RegistrationStatus;
    const cleanNotes = adminNotes || null;

    // 6. Ambil data pendaftaran
    const {
      data: registration,
      error: registrationError,
    } = await supabase
      .from("agenda_registrations")
      .select(`
        id,
        user_id,
        full_name,
        email,
        status,
        agenda:agendas (
          title
        )
      `)
      .eq("id", registrationId)
      .maybeSingle();

    if (registrationError) {
      console.error(
        "Gagal mengambil data pendaftaran:",
        registrationError
      );

      return jsonError(
        "Gagal mengambil data pendaftaran.",
        500
      );
    }

    if (!registration) {
      return jsonError(
        "Data pendaftaran tidak ditemukan.",
        404
      );
    }

    const agendaData = registration.agenda as unknown as
      | { title: string }
      | { title: string }[]
      | null;

    const agendaTitle = Array.isArray(agendaData)
      ? agendaData[0]?.title
      : agendaData?.title;

    if (!agendaTitle) {
      return jsonError(
        "Informasi agenda tidak ditemukan.",
        404
      );
    }

    // 7. Perbarui status pendaftaran
    const reviewedAt = new Date().toISOString();

    const {
      data: updatedRegistration,
      error: updateError,
    } = await supabase
      .from("agenda_registrations")
      .update({
        status: registrationStatus,
        admin_notes: cleanNotes,
        reviewed_by: user.id,
        reviewed_at: reviewedAt,
        updated_at: reviewedAt,
      })
      .eq("id", registrationId)
      .select("id")
      .maybeSingle();

    if (updateError) {
      console.error(
        "Gagal memperbarui status pendaftaran:",
        updateError
      );

      return jsonError(
        "Status pendaftaran gagal diperbarui.",
        500
      );
    }

    if (!updatedRegistration) {
      return jsonError(
        "Data pendaftaran tidak ditemukan.",
        404
      );
    }

    // 8. Periksa perubahan status
    const statusChanged =
      registration.status !== registrationStatus;

    const isFinalStatus =
      registrationStatus === "approved" ||
      registrationStatus === "rejected";

    // 9. Buat notifikasi dashboard anggota
    let notificationSent = false;
    let notificationError: string | null = null;

    if (
      statusChanged &&
      isFinalStatus &&
      registration.user_id
    ) {
      const isApproved = registrationStatus === "approved";

      const { error: notificationInsertError } = await supabase
        .from("member_notifications")
        .insert({
          user_id: registration.user_id,
          title: isApproved
            ? "Pendaftaran Agenda Disetujui"
            : "Pendaftaran Agenda Ditolak",
          message: isApproved
            ? `Selamat! Pendaftaran Anda untuk agenda "${agendaTitle}" telah disetujui.${cleanNotes ? ` Catatan admin: ${cleanNotes}` : ""}`
            : `Mohon maaf, pendaftaran Anda untuk agenda "${agendaTitle}" belum dapat diterima.${cleanNotes ? ` Catatan admin: ${cleanNotes}` : ""}`,
          type: isApproved ? "success" : "danger",
          link: "/anggota/dashboard",
        });

      if (notificationInsertError) {
        console.error(
          "Gagal menyimpan notifikasi anggota:",
          notificationInsertError
        );

        notificationError =
          "Status berhasil diperbarui, tetapi notifikasi dashboard gagal disimpan.";
      } else {
        notificationSent = true;
      }
    }

    // 10. Kirim email hanya jika status berubah menjadi final
    let emailSent = false;
    let emailError: string | null = null;

    if (statusChanged && isFinalStatus) {
      try {
        await sendRegistrationStatusEmail({
          to: registration.email,
          fullName: registration.full_name,
          agendaTitle,
          status: registrationStatus,
          adminNotes: cleanNotes,
        });

        emailSent = true;
      } catch (error) {
        console.error(
          "Gagal mengirim email peserta:",
          error
        );

        emailError =
          "Status berhasil diperbarui, tetapi email notifikasi gagal dikirim.";
      }
    }

    // 11. Respons API
    return NextResponse.json({
      success: true,
      message: "Status pendaftaran berhasil diperbarui.",
      emailSent,
      emailError,
      notificationSent,
      notificationError,
      status: registrationStatus,
    });
  } catch (error) {
    console.error(
      "Kesalahan API status pendaftaran:",
      error
    );

    return jsonError(
      "Terjadi kesalahan pada server.",
      500
    );
  }
}
