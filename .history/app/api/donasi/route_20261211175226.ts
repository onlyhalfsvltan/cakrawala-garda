import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const BUCKET_NAME = "donation-proofs";
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 256 * 1024;

const ALLOWED_FILES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

function getString(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

function getFileSignature(type: string, buffer: Buffer) {
  if (
    type === "image/jpeg" &&
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return true;
  }

  if (
    type === "image/png" &&
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    )
  ) {
    return true;
  }

  if (
    type === "image/webp" &&
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return true;
  }

  if (
    type === "application/pdf" &&
    buffer.length >= 5 &&
    buffer.toString("ascii", 0, 5) === "%PDF-"
  ) {
    return true;
  }

  return false;
}

function generateDonationCode() {
  const now = new Date();
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");

  return `CG-${datePart}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export async function POST(request: Request) {
  let uploadedPath: string | null = null;

  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().includes("multipart/form-data")) {
      return NextResponse.json(
        { message: "Format permintaan tidak valid." },
        { status: 400 }
      );
    }

    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > MAX_REQUEST_SIZE) {
      return NextResponse.json(
        { message: "Ukuran permintaan terlalu besar." },
        { status: 413 }
      );
    }

    const formData = await request.formData();

    const donorName = getString(
      formData.get("donorName") ?? formData.get("donor_name")
    );
    const donorEmail = getString(
      formData.get("donorEmail") ?? formData.get("donor_email")
    ).toLowerCase();
    const donorPhone = getString(
      formData.get("donorPhone") ??
        formData.get("donorWhatsapp") ??
        formData.get("donor_phone") ??
        formData.get("donor_whatsapp")
    );
    const message = getString(formData.get("message"));
    const isAnonymous =
      getString(formData.get("isAnonymous")) === "true" ||
      getString(formData.get("is_anonymous")) === "true";

    const amountValue = getString(formData.get("amount"));
    const amount = Number(amountValue);
    const paymentMethod = getString(
      formData.get("paymentMethod") ?? formData.get("payment_method")
    ).toLowerCase();

    const proofFile =
      formData.get("proof") ??
      formData.get("paymentProof") ??
      formData.get("payment_proof");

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

    const phoneDigits = donorPhone.replace(/\D/g, "");
    if (
      donorPhone.length > 25 ||
      phoneDigits.length < 8 ||
      phoneDigits.length > 15 ||
      !/^[+\d\s().-]+$/.test(donorPhone)
    ) {
      return NextResponse.json(
        { message: "Nomor WhatsApp tidak valid." },
        { status: 400 }
      );
    }

    if (message.length > 1000) {
      return NextResponse.json(
        { message: "Pesan maksimal 1.000 karakter." },
        { status: 400 }
      );
    }

    if (
      !Number.isSafeInteger(amount) ||
      amount < 1000 ||
      amount > 1_000_000_000
    ) {
      return NextResponse.json(
        { message: "Nominal donasi minimal Rp1.000 dan maksimal Rp1 miliar." },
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
        { message: "Format bukti harus JPG, PNG, WEBP, atau PDF." },
        { status: 400 }
      );
    }

    const fileBuffer = Buffer.from(await proofFile.arrayBuffer());
    if (!getFileSignature(proofFile.type, fileBuffer)) {
      return NextResponse.json(
        { message: "Isi file tidak sesuai dengan format yang diunggah." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const fileName = `${randomBytes(16).toString("hex")}.${extension}`;
    const filePath = `donations/${new Date().getFullYear()}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, fileBuffer, {
        contentType: proofFile.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Donation proof upload error:", uploadError.message);
      return NextResponse.json(
        { message: "Gagal mengunggah bukti pembayaran." },
        { status: 500 }
      );
    }

    uploadedPath = filePath;

    const { data: donation, error: insertError } = await supabase
      .from("donations")
      .insert({
        donation_code: generateDonationCode(),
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
      console.error("Donation insert error:", insertError.message);

      const { error: cleanupError } = await supabase.storage
        .from(BUCKET_NAME)
        .remove([filePath]);

      if (cleanupError) {
        console.error("Donation proof cleanup error:", cleanupError.message);
      }

      uploadedPath = null;

      return NextResponse.json(
        { message: "Gagal menyimpan data donasi. Silakan coba kembali." },
        { status: 500 }
      );
    }

    uploadedPath = null;

    return NextResponse.json(
      {
        message: "Donasi berhasil dikirim dan menunggu verifikasi.",
        donation,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create donation error:", error);

    if (uploadedPath) {
      try {
        const supabase = createAdminClient();
        const { error: cleanupError } = await supabase.storage
          .from(BUCKET_NAME)
          .remove([uploadedPath]);

        if (cleanupError) {
          console.error("Donation proof cleanup error:", cleanupError.message);
        }
      } catch (cleanupError) {
        console.error("Donation proof cleanup error:", cleanupError);
      }
    }

    return NextResponse.json(
      { message: "Terjadi kesalahan saat memproses donasi." },
      { status: 500 }
    );
  }
}