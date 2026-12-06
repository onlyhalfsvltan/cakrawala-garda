
import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET_NAME = "donation-proofs";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_FILES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

function generateDonationCode() {
  const date = new Date();
  const datePart = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("");

  const randomPart = randomBytes(3).toString("hex").toUpperCase();

  return `CG-${datePart}-${randomPart}`;
}

function getString(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  let uploadedPath: string | null = null;

  try {
    const formData = await request.formData();

    // Data donatur
    const donorName = getString(
      formData.get("donorName") ?? formData.get("donor_name")
    );

    const donorEmail = getString(
      formData.get("donorEmail") ?? formData.get("donor_email")
    ).toLowerCase();

    const donorPhone = getString(
      formData.get("donorPhone") ??
        formData.get("donorWhatsapp") ??
        formData.get("donor_phone")
    );

    const message = getString(formData.get("message"));

    const isAnonymous =
      getString(formData.get("isAnonymous")) === "true" ||
      getString(formData.get("is_anonymous")) === "true";

    // Data pembayaran
    const amountValue = getString(formData.get("amount"));
    const amount = Number(amountValue);

    const paymentMethod = getString(
      formData.get("paymentMethod") ??
        formData.get("payment_method")
    ).toLowerCase();

    const proofFile =
      formData.get("proof") ??
      formData.get("paymentProof") ??
      formData.get("payment_proof");

    // Validasi data wajib
    if (!donorName || !donorEmail || !donorPhone) {
      return NextResponse.json(
        { message: "Nama, email, dan nomor WhatsApp wajib diisi." },
        { status: 400 }
      );
    }

    if (donorName.length > 150) {
      return NextResponse.json(
        { message: "Nama donatur terlalu panjang." },
        { status: 400 }
      );
    }

    if (
      donorEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorEmail)
    ) {
      return NextResponse.json(
        { message: "Format email tidak valid." },
        { status: 400 }
      );
    }

    if (donorPhone.length < 8 || donorPhone.length > 20) {
      return NextResponse.json(
        { message: "Nomor WhatsApp tidak valid." },
        { status: 400 }
      );
    }

    if (
      !Number.isSafeInteger(amount) ||
      amount < 1000 ||
      amount > 1_000_000_000
    ) {
      return NextResponse.json(
        {
          message:
            "Nominal donasi minimal Rp1.000 dan maksimal Rp1 miliar.",
        },
        { status: 400 }
      );
    }

    if (!["bri", "qris"].includes(paymentMethod)) {
      return NextResponse.json(
        { message: "Metode pembayaran tidak valid." },
        { status: 400 }
      );
    }

    if (!(proofFile instanceof File) || proofFile.size === 0) {
      return NextResponse.json(
        { message: "Bukti pembayaran wajib diunggah." },
        { status: 400 }
      );
    }

    if (proofFile.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { message: "Ukuran bukti pembayaran maksimal 5 MB." },
        { status: 400 }
      );
    }

    const extension = ALLOWED_FILES[proofFile.type];

    if (!extension) {
      return NextResponse.json(
        {
          message:
            "Format bukti harus JPG, PNG, WEBP, atau PDF.",
        },
        { status: 400 }
      );
    }

    // Supabase Admin Client hanya digunakan di server.
    const supabase = createAdminClient();

    // Buat lokasi file yang unik di bucket privat.
    const fileName = `${randomBytes(16).toString("hex")}.${extension}`;
    const filePath = `donations/${new Date().getFullYear()}/${fileName}`;

    const fileBuffer = Buffer.from(await proofFile.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, fileBuffer, {
        contentType: proofFile.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Donation proof upload error:", uploadError);

      return NextResponse.json(
        { message: "Gagal mengunggah bukti pembayaran." },
        { status: 500 }
      );
    }

    uploadedPath = filePath;

    // Simpan data donasi.
    const donationCode = generateDonationCode();

    const { data: donation, error: insertError } = await supabase
      .from("donations")
      .insert({
        donation_code: donationCode,
        donor_name: donorName,
        donor_email: donorEmail,
        donor_phone: donorPhone,
        donor_whatsapp: donorPhone,
        is_anonymous: isAnonymous,
        amount,
        message: message || null,
        payment_method: paymentMethod,
        payment_status: "pending_verification",
        proof_path: filePath,
        proof_url: null,
      })
      .select(
        "id, donation_code, donor_name, amount, payment_method, payment_status, created_at"
      )
      .single();

    if (insertError) {
      console.error("Donation insert error:", insertError);

      // Hapus file jika penyimpanan data donasi gagal.
      await supabase.storage
        .from(BUCKET_NAME)
        .remove([filePath]);

      uploadedPath = null;

      return NextResponse.json(
        {
          message:
            "Gagal menyimpan data donasi. Silakan coba kembali.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message:
          "Donasi berhasil dikirim dan menunggu verifikasi.",
        donation,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create donation error:", error);

    // Upayakan pembersihan file jika terjadi error setelah upload.
    if (uploadedPath) {
      try {
        const supabase = createAdminClient();

        await supabase.storage
          .from(BUCKET_NAME)
          .remove([uploadedPath]);
      } catch (cleanupError) {
        console.error(
          "Donation proof cleanup error:",
          cleanupError
        );
      }
    }

    return NextResponse.json(
      {
        message:
          "Terjadi kesalahan saat memproses donasi.",
      },
      { status: 500 }
    );
  }
}
