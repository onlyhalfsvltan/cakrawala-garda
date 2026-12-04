
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendRegistrationStatusEmail } from "@/lib/resend";

type RequestBody = {
  registrationId: string;
  status: "pending" | "approved" | "rejected";
  adminNotes?: string | null;
};

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // 1. Verifikasi sesi admin
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Silakan login kembali." },
        { status: 401 }
      );
    }

    // 2. Verifikasi role admin
    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .in("role", ["admin", "super_admin"]);

    if (roleError || !roleData || roleData.length === 0) {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses admin." },
        { status: 403 }
      );
    }

    // 3. Validasi input
    const body = (await request.json()) as RequestBody;

    const { registrationId, status, adminNotes } = body;

    if (
      !registrationId ||
      !["pending", "approved", "rejected"].includes(status)
    ) {
      return NextResponse.json(
        { error: "Data permintaan tidak valid." },
        { status: 400 }
      );
    }

    // 4. Ambil data pendaftaran
    const { data: registration, error: registrationError } =
      await supabase
        .from("agenda_registrations")
        .select(`
          id,
          full_name,
          email,
          status,
          agenda:agendas (
            title
          )
        `)
        .eq("id", registrationId)
        .maybeSingle();

    if (registrationError || !registration) {
      return NextResponse.json(
        { error: "Data pendaftaran tidak ditemukan." },
        { status: 404 }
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
      return NextResponse.json(
        { error: "Informasi agenda tidak ditemukan." },
        { status: 404 }
      );
    }

    // 5. Perbarui status pendaftaran
    const reviewedAt = new Date().toISOString();
    const cleanNotes = adminNotes?.trim() || null;

    const { error: updateError } = await supabase
      .from("agenda_registrations")
      .update({
        status,
        admin_notes: cleanNotes,
        reviewed_by: user.id,
        reviewed_at: reviewedAt,
        updated_at: reviewedAt,
      })
      .eq("id", registrationId);

    if (updateError) {
      console.error("Gagal memperbarui status:", updateError);

      return NextResponse.json(
        { error: "Status pendaftaran gagal diperbarui." },
        { status: 500 }
      );
    }

    // 6. Kirim email hanya jika status berubah menjadi final
    let emailSent = false;
    let emailError: string | null = null;

    const statusChanged = registration.status !== status;
    const isFinalStatus = status === "approved" || status === "rejected";

    if (statusChanged && isFinalStatus) {
      try {
        await sendRegistrationStatusEmail({
          to: registration.email,
          fullName: registration.full_name,
          agendaTitle,
          status,
          adminNotes: cleanNotes,
        });

        emailSent = true;
      } catch (error) {
        console.error("Gagal mengirim email peserta:", error);

        emailError =
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat mengirim email.";
      }
    }

    return NextResponse.json({
      success: true,
      message: "Status pendaftaran berhasil diperbarui.",
      emailSent,
      emailError,
      status,
    });
  } catch (error) {
    console.error("Kesalahan API status pendaftaran:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
