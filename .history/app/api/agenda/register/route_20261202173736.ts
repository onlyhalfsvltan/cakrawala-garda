
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_MIME_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

const ALLOWED_CATEGORIES = [
  "Umum",
  "Anggota Yayasan",
  "Relawan",
  "Mitra/Undangan",
  "Media",
];

const ALLOWED_EDUCATION = [
  "SD",
  "SMP",
  "SMA/SMK",
  "Diploma",
  "S1",
  "S2",
  "S3",
  "Lainnya",
];

function jsonError(message: string, status: number) {
  return NextResponse.json({ success: false, message }, { status });
}

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

export async function POST(request: NextRequest) {
  let uploadedPath: string | null = null;
  let adminClient: ReturnType<typeof createAdminClient> | null = null;

  try {
    // Validasi origin untuk mencegah request lintas situs.
    const origin = request.headers.get("origin");
    const expectedOrigin = new URL(request.url).origin;

    if (!origin || origin !== expectedOrigin) {
      return jsonError("Origin request tidak valid.", 403);
    }

    // Pastikan request menggunakan multipart/form-data.
    const contentType = request.headers.get("content-type") ?? "";

    if (!contentType.includes("multipart/form-data")) {
      return jsonError("Format request tidak valid.", 415);
    }

    const formData = await request.formData();

    const agendaId = String(formData.get("agendaId") ?? "").trim();
    const fullName = String(formData.get("fullName") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const phone = String(formData.get("phone") ?? "").trim();
    const institution = String(formData.get("institution") ?? "").trim();
    const participantCategory = String(
      formData.get("category") ?? ""
    ).trim();
    const address = String(formData.get("address") ?? "").trim();
    const education = String(formData.get("education") ?? "").trim();
    const medicalHistory = String(
      formData.get("medicalHistory") ?? ""
    ).trim();

    const cvFile = formData.get("cvFile");

    // Validasi agenda.
    if (!isValidUuid(agendaId)) {
      return jsonError("ID agenda tidak valid.", 400);
    }

    // Validasi data wajib.
    if (
      !fullName ||
      !email ||
      !phone ||
      !institution ||
      !participantCategory ||
      !address ||
      !education ||
      !medicalHistory
    ) {
      return jsonError("Semua kolom wajib harus diisi.", 400);
    }

    if (
      fullName.length > 150 ||
      email.length > 254 ||
      phone.length > 30 ||
      institution.length > 150 ||
      address.length > 1000 ||
      medicalHistory.length > 2000
    ) {
      return jsonError("Ada data yang melebihi batas karakter.", 400);
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonError("Format email tidak valid.", 400);
    }

    if (!ALLOWED_CATEGORIES.includes(participantCategory)) {
      return jsonError("Kategori peserta tidak valid.", 400);
    }

    if (!ALLOWED_EDUCATION.includes(education)) {
      return jsonError("Pendidikan tidak valid.", 400);
    }

    // Validasi file CV.
    if (!(cvFile instanceof File) || cvFile.size === 0) {
      return jsonError("File CV wajib diunggah.", 400);
    }

    if (cvFile.size > MAX_FILE_SIZE) {
      return jsonError("Ukuran CV maksimal 5 MB.", 400);
    }

    const extension = cvFile.name.split(".").pop()?.toLowerCase();

    if (!extension || !Object.hasOwn(ALLOWED_MIME_TYPES, extension)) {
      return jsonError("Format CV harus PDF, DOC, atau DOCX.", 400);
    }

    if (cvFile.type !== ALLOWED_MIME_TYPES[extension]) {
      return jsonError("Tipe file CV tidak sesuai dengan formatnya.", 400);
    }

    adminClient = createAdminClient();

    // Pastikan agenda benar-benar tersedia dan dipublikasikan.
    const { data: agenda, error: agendaError } = await adminClient
      .from("agendas")
      .select("id")
      .eq("id", agendaId)
      .eq("status", "Dipublikasikan")
      .maybeSingle();

    if (agendaError) {
      console.error("Agenda validation error:", agendaError);
      return jsonError("Gagal memeriksa agenda.", 500);
    }

    if (!agenda) {
      return jsonError("Agenda tidak tersedia atau belum dipublikasikan.", 404);
    }

    // Upload CV ke bucket privat.
    const fileName = `${crypto.randomUUID()}.${extension}`;
    uploadedPath = `${agendaId}/${fileName}`;

    const fileBuffer = Buffer.from(await cvFile.arrayBuffer());

    const { error: uploadError } = await adminClient.storage
      .from("agenda-cvs")
      .upload(uploadedPath, fileBuffer, {
        cacheControl: "3600",
        contentType: ALLOWED_MIME_TYPES[extension],
        upsert: false,
      });

    if (uploadError) {
      console.error("CV upload error:", uploadError);
      uploadedPath = null;
      return jsonError("Gagal mengunggah CV. Silakan coba kembali.", 500);
    }

    // Simpan pendaftaran melalui RPC.
    const { data: registrationId, error: registrationError } =
      await adminClient.rpc("register_agenda_participant", {
        p_agenda_id: agendaId,
        p_full_name: fullName,
        p_email: email,
        p_phone: phone,
        p_institution: institution,
        p_participant_category: participantCategory,
        p_address: address,
        p_education: education,
        p_medical_history: medicalHistory,
        p_cv_path: uploadedPath,
      });

    if (registrationError) {
      console.error("Agenda registration RPC error:", registrationError);

      // RPC memberikan error dari database: hapus CV yang sudah diunggah.
      const { error: cleanupError } = await adminClient.storage
        .from("agenda-cvs")
        .remove([uploadedPath]);

      if (cleanupError) {
        console.error("CV cleanup error:", cleanupError);
      }

      uploadedPath = null;

      return jsonError(
        registrationError.message || "Pendaftaran agenda gagal.",
        400
      );
    }

    // Pendaftaran berhasil.
    uploadedPath = null;

    return NextResponse.json({
      success: true,
      message: "Pendaftaran berhasil dikirim.",
      registrationId,
    });
  } catch (error) {
    console.error("Public agenda registration error:", error);

    // Jangan menghapus file jika terjadi exception tak terduga
    // setelah RPC, karena hasil penyimpanan bisa belum diketahui.
    return jsonError("Terjadi kesalahan pada server. Silakan coba kembali.", 500);
  }
}
