
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    // Pastikan pengguna sudah login
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Sesi login tidak ditemukan." },
        { status: 401 }
      );
    }

    // Ambil notifikasi milik anggota yang sedang login
    const { data, error } = await supabase
      .from("member_notifications")
      .select("id, title, message, type, related_id, is_read, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      console.error("Notification query error:", error);

      return NextResponse.json(
        { error: "Gagal mengambil data notifikasi." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      notifications: data ?? [],
      unreadCount: (data ?? []).filter((item) => !item.is_read).length,
    });
  } catch (error) {
    console.error("Notification API error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Sesi login tidak ditemukan." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const notificationId = body?.notificationId;

    if (
      typeof notificationId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        notificationId
      )
    ) {
      return NextResponse.json(
        { error: "ID notifikasi tidak valid." },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("member_notifications")
      .update({ is_read: true })
      .eq("id", notificationId)
      .eq("user_id", user.id);

    if (error) {
      console.error("Notification update error:", error);

      return NextResponse.json(
        { error: "Gagal memperbarui notifikasi." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Notification PATCH error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
