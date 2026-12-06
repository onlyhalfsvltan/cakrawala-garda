
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MIN_DONATION = 1000;

const ALLOWED_FILES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  let uploadedPath: string | null = null;

  try {
    // Validasi origin untuk mengurangi risiko request lintas situs.
    const origin = request.headers.get("origin");
    const requestOrigin = new URL(request.url).origin;

    if (!origin || origin !== requestOrigin) {
      return jsonError("Permintaan tidak diizinkan.", 403);
    }

    if (
      !request.headers
        .get("content-type")
        ?.includes("multipart/form-data")
    ) {
      return jsonError("Format permintaan tidak valid.", 415);
    }

    const formData = await request.formData();

    const donorName = String(
      formData.get("donor_name") ?? ""
    ).trim();

    const donorEmail = String(
      formData.get("donor_email") ?? ""
    ).trim().toLowerCase();

    const donorPhone = String(
      formData.get("donor_phone") ?? ""
    ).trim();

    const amountValue = String(
      formData.get("amount") ?? ""
    ).trim();

    const message = String(
      formData.get("message") ?? ""
    ).trim();

    const paymentMethod = String(
      formData.get("payment_method") ?? ""
    ).trim();

    const proof = formData.get("proof");

    // Validasi data donatur.
    if (!donorName || donorName.length > 100) {
      return jsonError("Nama donatur wajib diisi (maksimal 100 karakter).", 400);
    }

    if (
      donorEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail)
    ) {
      return jsonError("Alamat email tidak valid.", 400);
    }

    if (
      !/^[0-9+\-\s()]{8,20}$/.test(donorPhone)
    ) {
      return jsonError("Nomor WhatsApp tidak valid.", 400);
    }

    const amount = Number(amountValue);

    if (
      !Number.isSafeInteger(amount) ||
      amount < MIN_DONATION
    ) {
      return jsonError("Nominal donasi minimal Rp1.000.", 400);
    }

    if (message.length > 2000) {
      return jsonError("Pesan maksimal 2.000 karakter.", 400);
    }

    if (!["bri", "qris"].includes(paymentMethod)) {
      return jsonError("Metode pembayaran tidak valid.", 400);
    }

    // Bukti pembayaran wajib diunggah.
    if (!(proof instanceof File)) {
      return jsonError("Bukti pembayaran wajib diunggah.", 400);
    }

    if (proof.size === 0 || proof.size > MAX_FILE_SIZE) {
      return jsonError(
        "Ukuran bukti pembayaran harus lebih dari 0 dan maksimal 5 MB.",
        400
      );
    }

    const extension = ALLOWED_FILES[proof.type];

    if (!extension) {
      return jsonError(
        "Format bukti pembayaran harus JPG, PNG, WEBP, atau PDF.",
        400
      );
    }

    // Pemeriksaan signature dasar agar file tidak hanya
    // mengandalkan MIME type dari browser.
    const fileBytes = new Uint8Array(
      await proof.slice(0, 12).arrayBuffer()
    );

    const isValidSignature =
      (extension === "jpg" &&
        fileBytes[0] === 0xff &&
        fileBytes[1] === 0xd8 &&
        fileBytes[2] === 0xff) ||
      (extension === "png" &&
        fileBytes[0] === 0x89 &&
        fileBytes[1] === 0x50 &&
        fileBytes[2] === 0x4e &&
        fileBytes[3] === 0x47) ||
      (extension === "webp" &&
        String.fromCharCode(...fileBytes.slice(0, 4)) === "RIFF" &&
        String.fromCharCode(...fileBytes.slice(8, 12)) === "WEBP") ||
      (extension === "pdf" &&
        String.fromCharCode(...fileBytes.slice(0, 5)) === "%PDF-");

    if (!isValidSignature) {
      return jsonError("Isi file tidak sesuai dengan format yang dipilih.", 400);
    }

    const supabaseAdmin = createAdminClient();

    const donationId = crypto.randomUUID();

    uploadedPath = `${donationId}/${crypto.randomUUID()}.${extension}`;

    // Upload bukti pembayaran ke bucket privat.
    const { error: uploadError } = await supabaseAdmin.storage
      .from("donation-proofs")
      .upload(uploadedPath, proof, {
        contentType: proof.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Gagal mengunggah bukti donasi:", uploadError);
      return jsonError("Gagal mengunggah bukti pembayaran.", 500);
    }

    // Simpan data donasi setelah upload berhasil.
    const { data: donation, error: insertError } =
      await supabaseAdmin
        .from("donations")
        .insert({
          id: donationId,
          donor_name: donorName,
          donor_email: donorEmail,
          donor_phone: donorPhone,
          amount,
          message: message || null,
          payment_method: paymentMethod,
          payment_status: "pending_verification",
          proof_url: uploadedPath,
        })
        .select("id, amount, payment_method, payment_status, created_at")
        .single();

    if (insertError) {
      console.error("Gagal menyimpan data donasi:", insertError);

      // Bersihkan file jika penyimpanan data gagal.
      const { error: cleanupError } = await supabaseAdmin.storage
        .from("donation-proofs")
        .remove([uploadedPath]);

      if (cleanupError) {
        console.error(
          "Gagal membersihkan file bukti donasi:",
          cleanupError
        );
      }

      uploadedPath = null;

      return jsonError("Gagal menyimpan data donasi.", 500);
    }

    return NextResponse.json(
      {
        message: "Konfirmasi donasi berhasil dikirim.",
        donation: {
          id: donation.id,
          amount: donation.amount,
          paymentMethod: donation.payment_method,
          paymentStatus: donation.payment_status,
          createdAt: donation.created_at,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Kesalahan API donasi:", error);

    return jsonError(
      "Terjadi kesalahan saat memproses donasi.",
      500
    );
  }
}
