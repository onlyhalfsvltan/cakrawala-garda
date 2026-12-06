
// ==================================================
// DELETE: Menghapus data pendaftaran anggota yang ditolak
// ==================================================
export async function DELETE(request: Request) {
  try {
    // Pemeriksaan asal permintaan
    const origin = request.headers.get("origin");
    const requestOrigin = new URL(request.url).origin;

    if (!origin || origin !== requestOrigin) {
      return jsonError("Permintaan tidak diizinkan.", 403);
    }

    // Pastikan request menggunakan JSON
    if (
      !request.headers
        .get("content-type")
        ?.includes("application/json")
    ) {
      return jsonError("Format permintaan tidak valid.", 415);
    }

    // Memeriksa hak akses administrator
    const { user, response } = await verifyAdmin();

    if (response) return response;
    if (!user) return jsonError("Unauthorized.", 401);

    // Membaca dan memvalidasi JSON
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

    const id =
      typeof body.id === "string" ? body.id.trim() : "";

    if (!UUID_REGEX.test(id)) {
      return jsonError("ID pendaftaran tidak valid.", 400);
    }

    const supabaseAdmin = createAdminClient();

    // Hanya pendaftaran berstatus rejected yang boleh dihapus.
    // Kondisi status diperiksa kembali saat DELETE dijalankan.
    const { data: deletedMember, error: deleteError } =
      await supabaseAdmin
        .from("membership_applications")
        .delete()
        .eq("id", id)
        .eq("status", "rejected")
        .select("id, user_id, full_name, cv_url")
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

    // Hapus file CV dari bucket private jika tersedia.
    let cvCleanupWarning: string | null = null;

    if (deletedMember.cv_url) {
      const { error: storageError } = await supabaseAdmin.storage
        .from("member-cvs")
        .remove([deletedMember.cv_url]);

      if (storageError) {
        console.error(
          "Data pendaftaran sudah dihapus, tetapi file CV gagal dihapus:",
          storageError
        );

        cvCleanupWarning =
          "Data pendaftaran berhasil dihapus, tetapi file CV belum berhasil dibersihkan dari penyimpanan.";
      }
    }

    return NextResponse.json({
      message: "Data pendaftaran anggota berhasil dihapus.",
      deletedMember: {
        id: deletedMember.id,
        userId: deletedMember.user_id,
        name: deletedMember.full_name,
      },
      warning: cvCleanupWarning,
    });
  } catch (error) {
    console.error("Admin anggota DELETE error:", error);

    return jsonError(
      "Terjadi kesalahan pada server.",
      500
    );
  }
}
