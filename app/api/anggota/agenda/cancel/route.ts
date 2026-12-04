
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // Pastikan anggota sudah login.
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const registrationId = body?.registrationId;

    if (
      typeof registrationId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        registrationId
      )
    ) {
      return NextResponse.json(
        { error: "ID pendaftaran tidak valid." },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();

    // Ambil data pendaftaran dan pastikan milik anggota yang login.
    const { data: registration, error: registrationError } =
      await adminClient
        .from("agenda_registrations")
        .select("id, agenda_id, user_id, status, full_name")
        .eq("id", registrationId)
        .eq("user_id", user.id)
        .maybeSingle();

    if (registrationError) {
      console.error(
        "Gagal mengambil pendaftaran:",
        registrationError
      );

      return NextResponse.json(
        { error: "Gagal mengambil data pendaftaran." },
        { status: 500 }
      );
    }

    if (!registration) {
      return NextResponse.json(
        { error: "Pendaftaran tidak ditemukan." },
        { status: 404 }
      );
    }

    if (
      !["pending", "approved"].includes(registration.status)
    ) {
      return NextResponse.json(
        {
          error:
            "Pendaftaran ini tidak dapat dibatalkan karena statusnya sudah berubah.",
        },
        { status: 400 }
      );
    }

    // Ambil nama anggota dari data pendaftaran.
    let memberName = registration.full_name?.trim() || "";

    // Jika nama pada pendaftaran kosong, gunakan profil anggota.
    if (!memberName) {
      const { data: profile, error: profileError } =
        await adminClient
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .maybeSingle();

      if (profileError) {
        console.error(
          "Gagal mengambil profil anggota:",
          profileError
        );
      }

      memberName = profile?.full_name?.trim() || "";
    }

    if (!memberName) {
      memberName = user.email?.trim() || "Anggota";
    }

    // Ambil nama agenda.
    const { data: agenda, error: agendaError } =
      await adminClient
        .from("agendas")
        .select("title")
        .eq("id", registration.agenda_id)
        .maybeSingle();

    if (agendaError) {
      console.error("Gagal mengambil agenda:", agendaError);
    }

    const agendaTitle = agenda?.title || "Agenda Yayasan";

    // Ubah status hanya jika masih pending atau approved.
    const { data: updatedRegistration, error: updateError } =
      await adminClient
        .from("agenda_registrations")
        .update({
          status: "cancelled",
          updated_at: new Date().toISOString(),
        })
        .eq("id", registration.id)
        .eq("user_id", user.id)
        .in("status", ["pending", "approved"])
        .select("id")
        .maybeSingle();

    if (updateError) {
      console.error(
        "Gagal membatalkan pendaftaran:",
        updateError
      );

      return NextResponse.json(
        { error: "Gagal memperbarui status pendaftaran." },
        { status: 500 }
      );
    }

    if (!updatedRegistration) {
      return NextResponse.json(
        {
          error:
            "Pendaftaran sudah berubah atau telah dibatalkan sebelumnya.",
        },
        { status: 409 }
      );
    }

    // Notifikasi untuk anggota.
    const { error: memberNotificationError } =
      await adminClient
        .from("member_notifications")
        .insert({
          user_id: user.id,
          title: "Pendaftaran Agenda Dibatalkan",
          message: `Anda telah membatalkan pendaftaran agenda "${agendaTitle}".`,
          type: "info",
          link: "/anggota/dashboard",
        });

    if (memberNotificationError) {
      console.error(
        "Gagal mengirim notifikasi anggota:",
        memberNotificationError
      );
    }

    // Ambil seluruh administrator.
    const { data: adminRoles, error: adminRolesError } =
      await adminClient
        .from("user_roles")
        .select("user_id")
        .in("role", ["admin", "super_admin"]);

    let adminNotificationSent = false;

    if (adminRolesError) {
      console.error(
        "Gagal mengambil administrator:",
        adminRolesError
      );
    } else {
      const adminIds = [
        ...new Set(
          (adminRoles || [])
            .map((item) => item.user_id)
            .filter((id): id is string => Boolean(id))
        ),
      ];

      if (adminIds.length > 0) {
        const notifications = adminIds.map((adminId) => ({
          user_id: adminId,
          title: "Pembatalan Pendaftaran Agenda",
          message: `${memberName} telah membatalkan pendaftaran agenda "${agendaTitle}".`,
          type: "info",
          link: "/admin/agenda/peserta",
        }));

        const { error: adminNotificationError } =
          await adminClient
            .from("admin_notifications")
            .insert(notifications);

        if (adminNotificationError) {
          console.error(
            "Gagal mengirim notifikasi administrator:",
            adminNotificationError
          );
        } else {
          adminNotificationSent = true;
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: "Pendaftaran agenda berhasil dibatalkan.",
      memberNotificationSent: !memberNotificationError,
      adminNotificationSent,
    });
  } catch (error) {
    console.error("Kesalahan pembatalan agenda:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
