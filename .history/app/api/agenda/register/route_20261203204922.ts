
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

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
  "SD/Sederajat",
  "SMP/Sederajat",
  "SMA/SMK/Sederajat",
  "Diploma (D1-D3)",
  "Sarjana (S1)",
  "Magister (S2)",
  "Doktor (S3)",
  "Lainnya",
];

function normalizeEducation(value: string | null | undefined): string {
  if (!value?.trim()) return "";

  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[–—]/g, "-");

  const educationMap: Record<string, string> = {
    sd: "SD/Sederajat",
    "sd/sederajat": "SD/Sederajat",
    "sekolah dasar": "SD/Sederajat",

    smp: "SMP/Sederajat",
    sltp: "SMP/Sederajat",
    "smp/sederajat": "SMP/Sederajat",
    "sekolah menengah pertama": "SMP/Sederajat",

    sma: "SMA/SMK/Sederajat",
    smu: "SMA/SMK/Sederajat",
    smk: "SMA/SMK/Sederajat",
    "sma/smk": "SMA/SMK/Sederajat",
    "sma/smk/sederajat": "SMA/SMK/Sederajat",
    "sma sederajat": "SMA/SMK/Sederajat",
    "smk sederajat": "SMA/SMK/Sederajat",
    "sekolah menengah atas": "SMA/SMK/Sederajat",
    "sekolah menengah umum": "SMA/SMK/Sederajat",
    "sekolah menengah kejuruan": "SMA/SMK/Sederajat",
    "sekolah menengah atas/kejuruan": "SMA/SMK/Sederajat",

    d1: "Diploma (D1-D3)",
    d2: "Diploma (D1-D3)",
    d3: "Diploma (D1-D3)",
    "d-1": "Diploma (D1-D3)",
    "d-2": "Diploma (D1-D3)",
    "d-3": "Diploma (D1-D3)",
    "d1-d3": "Diploma (D1-D3)",
    diploma: "Diploma (D1-D3)",
    "diploma 1": "Diploma (D1-D3)",
    "diploma 2": "Diploma (D1-D3)",
    "diploma 3": "Diploma (D1-D3)",
    "diploma i": "Diploma (D1-D3)",
    "diploma ii": "Diploma (D1-D3)",
    "diploma iii": "Diploma (D1-D3)",
    "diploma (d1-d3)": "Diploma (D1-D3)",

    d4: "Sarjana (S1)",
    "d-4": "Sarjana (S1)",
    "diploma 4": "Sarjana (S1)",
    "diploma iv": "Sarjana (S1)",
    "d4/s1": "Sarjana (S1)",
    "d-4/s1": "Sarjana (S1)",
    s1: "Sarjana (S1)",
    "s-1": "Sarjana (S1)",
    sarjana: "Sarjana (S1)",
    "sarjana (s1)": "Sarjana (S1)",
    "strata 1": "Sarjana (S1)",
    "strata satu": "Sarjana (S1)",

    s2: "Magister (S2)",
    "s-2": "Magister (S2)",
    magister: "Magister (S2)",
    "magister (s2)": "Magister (S2)",
    "strata 2": "Magister (S2)",
    "strata dua": "Magister (S2)",

    s3: "Doktor (S3)",
    "s-3": "Doktor (S3)",
    doktor: "Doktor (S3)",
    "doktor (s3)": "Doktor (S3)",
    "strata 3": "Doktor (S3)",
    "strata tiga": "Doktor (S3)",

    lainnya: "Lainnya",
    lain: "Lainnya",
  };

  if (educationMap[normalized]) {
    return educationMap[normalized];
  }

  const exactMatch = ALLOWED_EDUCATION.find(
    (option) => option.toLowerCase() === normalized
  );

  if (exactMatch) {
    return exactMatch;
  }

  if (/^(sd|sekolah dasar)(\s|\(|$)/.test(normalized)) {
    return "SD/Sederajat";
  }

  if (/^(smp|sltp|sekolah menengah pertama)(\s|\(|$)/.test(normalized)) {
    return "SMP/Sederajat";
  }

  if (
    /^(sma|smu|smk|sekolah menengah atas|sekolah menengah umum|sekolah menengah kejuruan)(\s|\(|$)/.test(
      normalized
    )
  ) {
    return "SMA/SMK/Sederajat";
  }

  if (
    /^(d4|d-4|diploma 4|diploma iv|d4\/s1|d-4\/s1)(\s|\(|$)/.test(
      normalized
    )
  ) {
    return "Sarjana (S1)";
  }

  if (/^(s1|s-1|strata 1|strata satu|sarjana)(\s|\(|$)/.test(normalized)) {
    return "Sarjana (S1)";
  }

  if (/^(s2|s-2|strata 2|strata dua|magister)(\s|\(|$)/.test(normalized)) {
    return "Magister (S2)";
  }

  if (/^(s3|s-3|strata 3|strata tiga|doktor)(\s|\(|$)/.test(normalized)) {
    return "Doktor (S3)";
  }

  if (
    /^(d1|d2|d3|d-1|d-2|d-3|diploma)(\s|\(|$)/.test(normalized)
  ) {
    return "Diploma (D1-D3)";
  }

  return "Lainnya";
}

function jsonError(message: string, status: number) {
  return NextResponse.json(
    { success: false, message },
    { status }
  );
}

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

export async function POST(request: NextRequest) {
  let uploadedPath: string | null = null;

  try {
    const origin = request.headers.get("origin");
    const expectedOrigin = new URL(request.url).origin;

    if (!origin || origin !== expectedOrigin) {
      return jsonError("Origin request tidak valid.", 403);
    }

    const contentType = request.headers.get("content-type") ?? "";

    if (!contentType.includes("multipart/form-data")) {
      return jsonError("Format request tidak valid.", 415);
    }

    const formData = await request.formData();

    const agendaId = String(formData.get("agendaId") ?? "").trim();
    const memberRegistration =
      formData.get("memberRegistration") === "true";

    if (!isValidUuid(agendaId)) {
      return jsonError("ID agenda tidak valid.", 400);
    }

    const adminClient = createAdminClient();

    // Pastikan agenda tersedia.
    const { data: agenda, error: agendaError } = await adminClient
      .from("agendas")
      .select("id, title, category")
      .eq("id", agendaId)
      .eq("status", "Dipublikasikan")
      .maybeSingle();

    if (agendaError) {
      console.error("Agenda validation error:", agendaError);
      return jsonError("Gagal memeriksa agenda.", 500);
    }

    if (!agenda) {
      return jsonError(
        "Agenda tidak tersedia atau belum dipublikasikan.",
        404
      );
    }

    const isTrainingWork =
      String(agenda.category ?? "").trim().toLowerCase() ===
      "pendidikan dan pelatihan kerja";

    let fullName = "";
    let email = "";
    let phone = "";
    let institution = "";
    let participantCategory = "";
    let address = "";
    let education = "";
    let medicalHistory = "";
    let cvPath: string | null = null;
    let userId: string | null = null;

    const cvFile = formData.get("cvFile");

    if (memberRegistration) {
      // Identitas anggota wajib berasal dari sesi server.
      const supabase = await createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        return jsonError(
          "Silakan login sebagai anggota terlebih dahulu.",
          401
        );
      }

      userId = user.id;
      email = user.email?.trim().toLowerCase() ?? "";

      if (!email) {
        return jsonError(
          "Email akun anggota tidak ditemukan.",
          400
        );
      }

      // Hanya anggota yang sudah disetujui.
      const { data: membership, error: membershipError } =
        await adminClient
          .from("membership_applications")
          .select(
            "user_id, full_name, phone, address, education, institution, cv_url"
          )
          .eq("user_id", user.id)
          .eq("status", "approved")
          .maybeSingle();

      if (membershipError) {
        console.error("Membership lookup error:", membershipError);
        return jsonError(
          "Gagal memeriksa data keanggotaan.",
          500
        );
      }

      if (!membership) {
        return jsonError(
          "Akun ini belum terdaftar sebagai anggota yang disetujui.",
          403
        );
      }

      // Ambil data profil terbaru.
      const { data: profile, error: profileError } =
        await adminClient
          .from("profiles")
          .select(
            "full_name, phone, address, education, institution"
          )
          .eq("id", user.id)
          .maybeSingle();

      if (profileError) {
        console.error("Profile lookup error:", profileError);
        return jsonError(
          "Gagal mengambil profil anggota.",
          500
        );
      }

      fullName =
        profile?.full_name?.trim() ||
        membership.full_name?.trim() ||
        "";

      phone =
        profile?.phone?.trim() ||
        membership.phone?.trim() ||
        "";

      address =
        profile?.address?.trim() ||
        membership.address?.trim() ||
        "";

      const rawEducation =
        profile?.education?.trim() ||
        membership.education?.trim() ||
        "";

      education = normalizeEducation(rawEducation);

      institution =
        profile?.institution?.trim() ||
        membership.institution?.trim() ||
        "";

      participantCategory = "Anggota Yayasan";

      medicalHistory = String(
        formData.get("medicalHistory") ?? ""
      ).trim();

      // CV diambil dari aplikasi keanggotaan.
      cvPath = membership.cv_url?.trim() || null;

      if (isTrainingWork && !cvPath) {
        return jsonError(
          "CV anggota belum tersedia. Silakan hubungi administrator.",
          400
        );
      }

      // Anggota tidak boleh mengunggah CV pengganti.
      if (cvFile instanceof File && cvFile.size > 0) {
        return jsonError(
          "Anggota tidak perlu mengunggah CV kembali.",
          400
        );
      }
    } else {
      // Jalur pengunjung umum tetap menggunakan data formulir.
      fullName = String(formData.get("fullName") ?? "").trim();
      email = String(formData.get("email") ?? "")
        .trim()
        .toLowerCase();

      phone = String(formData.get("phone") ?? "").trim();

      institution = String(
        formData.get("institution") ?? ""
      ).trim();

      participantCategory = String(
        formData.get("category") ?? ""
      ).trim();

      address = String(formData.get("address") ?? "").trim();
      education = String(formData.get("education") ?? "").trim();

      medicalHistory = String(
        formData.get("medicalHistory") ?? ""
      ).trim();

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
        return jsonError(
          "Semua kolom wajib harus diisi.",
          400
        );
      }

      if (!ALLOWED_CATEGORIES.includes(participantCategory)) {
        return jsonError("Kategori peserta tidak valid.", 400);
      }

      if (!ALLOWED_EDUCATION.includes(education)) {
        return jsonError("Pendidikan terakhir tidak valid.", 400);
      }

      if (!(cvFile instanceof File) || cvFile.size === 0) {
        return jsonError("File CV wajib diunggah.", 400);
      }

      if (cvFile.size > MAX_FILE_SIZE) {
        return jsonError("Ukuran CV maksimal 5 MB.", 400);
      }

      const extension = cvFile.name.split(".").pop()?.toLowerCase();

      if (
        !extension ||
        !Object.hasOwn(ALLOWED_MIME_TYPES, extension)
      ) {
        return jsonError(
          "Format CV harus PDF, DOC, atau DOCX.",
          400
        );
      }

      if (cvFile.type !== ALLOWED_MIME_TYPES[extension]) {
        return jsonError(
          "Tipe file CV tidak sesuai dengan formatnya.",
          400
        );
      }

      const fileName = `${crypto.randomUUID()}.${extension}`;

      uploadedPath = `${agendaId}/${fileName}`;

      const fileBuffer = Buffer.from(
        await cvFile.arrayBuffer()
      );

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

        return jsonError(
          "Gagal mengunggah CV. Silakan coba kembali.",
          500
        );
      }

      cvPath = uploadedPath;
    }

    // Validasi data final.
    if (
      !fullName ||
      !email ||
      !phone ||
      !address ||
      !education ||
      !medicalHistory
    ) {
      return jsonError(
        memberRegistration
          ? "Data profil anggota belum lengkap. Silakan perbarui profil terlebih dahulu dan isi riwayat kesehatan pada formulir."
          : "Semua kolom wajib harus diisi.",
        400
      );
    }

    if (
      fullName.length > 150 ||
      email.length > 254 ||
      phone.length > 30 ||
      institution.length > 150 ||
      address.length > 1000 ||
      medicalHistory.length > 2000
    ) {
      return jsonError(
        "Ada data yang melebihi batas karakter.",
        400
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonError("Format email tidak valid.", 400);
    }

    if (!ALLOWED_EDUCATION.includes(education)) {
      return jsonError("Pendidikan terakhir tidak valid.", 400);
    }

    // Panggil RPC menggunakan service_role.
    const {
      data: registrationId,
      error: registrationError,
    } = await adminClient.rpc("register_agenda_participant", {
      p_agenda_id: agendaId,
      p_full_name: fullName,
      p_email: email,
      p_phone: phone,
      p_institution: institution,
      p_participant_category: participantCategory,
      p_address: address,
      p_education: education,
      p_medical_history: medicalHistory,
      p_cv_path: cvPath,
      p_user_id: userId,
    });

    if (registrationError) {
      console.error(
        "Agenda registration RPC error:",
        registrationError
      );

      if (uploadedPath) {
        const { error: cleanupError } =
          await adminClient.storage
            .from("agenda-cvs")
            .remove([uploadedPath]);

        if (cleanupError) {
          console.error("CV cleanup error:", cleanupError);
        }

        uploadedPath = null;
      }

      const message = registrationError.message.toLowerCase();

      if (
        registrationError.code === "23505" ||
        message.includes("duplicate key")
      ) {
        return jsonError(
          "Akun atau email tersebut sudah terdaftar pada agenda ini.",
          409
        );
      }

      if (message.includes("kuota")) {
        return jsonError(
          "Maaf, kuota pendaftaran agenda ini sudah penuh.",
          409
        );
      }

      if (
        message.includes("keanggotaan") ||
        message.includes("anggota")
      ) {
        return jsonError(
          "Data keanggotaan atau CV anggota tidak valid.",
          400
        );
      }

      if (message.includes("cv") || message.includes("file")) {
        return jsonError(
          "File CV tidak ditemukan atau tidak valid.",
          400
        );
      }

      if (
        message.includes("agenda tidak ditemukan") ||
        message.includes("belum dipublikasikan")
      ) {
        return jsonError(
          "Agenda ini tidak tersedia untuk pendaftaran.",
          404
        );
      }

      console.error(
        "Unmapped registration error:",
        registrationError
      );

      return jsonError(
        "Pendaftaran belum berhasil. Silakan coba kembali.",
        400
      );
    }

    uploadedPath = null;

    // ==========================================
    // NOTIFIKASI PENDAFTARAN AGENDA
    // ==========================================

    let memberNotificationSent = false;
    let adminNotificationSent = false;
    const notificationErrors: string[] = [];

    // Notifikasi aktivitas anggota hanya untuk anggota
    // yang mendaftar menggunakan akun terautentikasi.
    if (memberRegistration && userId) {
      const agendaTitle = agenda.title || "Agenda";

      // 1. Kirim notifikasi ke dashboard anggota.
      const { error: memberNotificationError } =
        await adminClient
          .from("member_notifications")
          .insert({
            user_id: userId,
            title: "Pendaftaran Agenda Berhasil",
            message: `Pendaftaran Anda untuk agenda "${agendaTitle}" berhasil dikirim dan sedang menunggu proses verifikasi administrator.`,
            type: "success",
            link: "/anggota/dashboard",
          });

      if (memberNotificationError) {
        console.error(
          "Gagal membuat notifikasi anggota:",
          memberNotificationError
        );

        notificationErrors.push(
          "Notifikasi anggota gagal disimpan."
        );
      } else {
        memberNotificationSent = true;
      }

      // 2. Ambil seluruh admin dan super admin.
      const { data: adminRoles, error: adminRolesError } =
        await adminClient
          .from("user_roles")
          .select("user_id")
          .in("role", ["admin", "super_admin"]);

      if (adminRolesError) {
        console.error(
          "Gagal mengambil daftar administrator:",
          adminRolesError
        );

        notificationErrors.push(
          "Daftar administrator gagal diambil."
        );
      } else {
        // Hilangkan duplikasi jika satu akun memiliki
        // role admin sekaligus super_admin.
        const adminUserIds = [
          ...new Set(
            (adminRoles || [])
              .map((item) => item.user_id)
              .filter(
                (id): id is string =>
                  typeof id === "string" && id.length > 0
              )
          ),
        ];

        if (adminUserIds.length > 0) {
          const adminNotifications = adminUserIds.map(
            (adminUserId) => ({
              user_id: adminUserId,
              title: "Pendaftaran Agenda Baru",
              message: `Anggota ${fullName} telah mendaftar pada agenda "${agendaTitle}". Silakan periksa data pendaftaran peserta.`,
              type: "info" as const,
              link: "/admin/agenda/peserta",
            })
          );

          const { error: adminNotificationError } =
            await adminClient
              .from("admin_notifications")
              .insert(adminNotifications);

          if (adminNotificationError) {
            console.error(
              "Gagal membuat notifikasi administrator:",
              adminNotificationError
            );

            notificationErrors.push(
              "Notifikasi administrator gagal disimpan."
            );
          } else {
            adminNotificationSent = true;
          }
        } else {
          notificationErrors.push(
            "Tidak ditemukan akun administrator untuk menerima notifikasi."
          );
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: "Pendaftaran berhasil dikirim.",
      registrationId,
      memberNotificationSent,
      adminNotificationSent,
      notificationErrors,
    });
  } catch (error) {
    console.error("Agenda registration error:", error);

    if (uploadedPath) {
      try {
        const adminClient = createAdminClient();

        await adminClient.storage
          .from("agenda-cvs")
          .remove([uploadedPath]);
      } catch (cleanupError) {
        console.error("CV cleanup error:", cleanupError);
      }
    }

    return jsonError(
      "Terjadi kesalahan pada server. Silakan coba kembali.",
      500
    );
  }
}
