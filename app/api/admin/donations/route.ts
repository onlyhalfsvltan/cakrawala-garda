
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET_NAME = "donation-proofs";
const SIGNED_URL_EXPIRES = 10 * 60;

type DonationStatus = "paid" | "rejected";

async function authorizeAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        { message: "Belum login." },
        { status: 401 }
      ),
    };
  }

  const { data: roleData, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["admin", "super_admin"])
    .limit(1)
    .maybeSingle();

  if (roleError || !roleData) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        { message: "Akses administrator ditolak." },
        { status: 403 }
      ),
    };
  }

  return {
    authorized: true as const,
    user,
  };
}

export async function GET() {
  try {
    const auth = await authorizeAdmin();

    if (!auth.authorized) {
      return auth.response;
    }

    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("donations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Get donations error:", error);
      throw error;
    }

    const donations = await Promise.all(
      (data ?? []).map(async (donation) => {
        let proofSignedUrl: string | null = null;

        if (donation.proof_path) {
          const { data: signedData, error: signedError } =
            await supabase.storage
              .from(BUCKET_NAME)
              .createSignedUrl(
                donation.proof_path,
                SIGNED_URL_EXPIRES
              );

          if (signedError) {
            console.error(
              "Create donation proof URL error:",
              signedError
            );
          } else {
            proofSignedUrl = signedData.signedUrl;
          }
        }

        return {
          ...donation,
          proof_signed_url: proofSignedUrl,
        };
      })
    );

    return NextResponse.json({ donations });
  } catch (error) {
    console.error("Admin get donations error:", error);

    return NextResponse.json(
      { message: "Gagal mengambil data donasi." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await authorizeAdmin();

    if (!auth.authorized) {
      return auth.response;
    }

    const body = await request.json();

    const id =
      typeof body.id === "string" ? body.id.trim() : "";

    const status = body.status as DonationStatus;

    const adminNote =
      typeof body.adminNote === "string"
        ? body.adminNote.trim()
        : "";

    if (!id) {
      return NextResponse.json(
        { message: "ID donasi wajib diisi." },
        { status: 400 }
      );
    }

    if (!["paid", "rejected"].includes(status)) {
      return NextResponse.json(
        { message: "Status verifikasi tidak valid." },
        { status: 400 }
      );
    }

    if (adminNote.length > 2000) {
      return NextResponse.json(
        { message: "Catatan admin maksimal 2.000 karakter." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    // Pastikan donasi memang ada dan belum diverifikasi.
    const { data: existing, error: existingError } =
      await supabase
        .from("donations")
        .select("id, payment_status")
        .eq("id", id)
        .maybeSingle();

    if (existingError) {
      throw existingError;
    }

    if (!existing) {
      return NextResponse.json(
        { message: "Data donasi tidak ditemukan." },
        { status: 404 }
      );
    }

    if (
      !["pending_verification", "pending_payment"].includes(
        existing.payment_status
      )
    ) {
      return NextResponse.json(
        {
          message:
            "Donasi ini sudah diproses sebelumnya.",
        },
        { status: 409 }
      );
    }

    const reviewedAt = new Date().toISOString();

    const updateData = {
      payment_status: status,

      // Sinkronisasi kolom catatan lama dan baru.
      admin_notes: adminNote || null,
      admin_note: adminNote || null,

      // Informasi pemeriksaan.
      reviewed_by: auth.user.id,
      reviewed_at: reviewedAt,

      // Informasi verifikasi pembayaran.
      verified_by:
        status === "paid" ? auth.user.id : null,
      verified_at:
        status === "paid" ? reviewedAt : null,

      updated_at: reviewedAt,
    };

    const { data: donation, error: updateError } =
      await supabase
        .from("donations")
        .update(updateData)
        .eq("id", id)
        .select("*")
        .single();

    if (updateError) {
      console.error("Update donation error:", updateError);
      throw updateError;
    }

    return NextResponse.json({
      message:
        status === "paid"
          ? "Donasi berhasil diverifikasi."
          : "Donasi berhasil ditolak.",
      donation,
    });
  } catch (error) {
    console.error("Admin update donation error:", error);

    return NextResponse.json(
      { message: "Gagal memperbarui status donasi." },
      { status: 500 }
    );
  }
}
