
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Batas total request untuk dua file dan overhead multipart.
const MAX_REQUEST_SIZE = 11 * 1024 * 1024;

type StorageError = {
  message: string;
  name?: string;
  statusCode?: string;
  error?: string;
};

function validatePdf(file: File): boolean {
  return (
    file.type === "application/pdf" &&
    file.name.toLowerCase().endsWith(".pdf")
  );
}

async function validateKtp(file: File): Promise<boolean> {
  const extension = file.name.split(".").pop()?.toLowerCase();

  const allowedTypes: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    pdf: "application/pdf",
  };

  if (!extension || allowedTypes[extension] !== file.type) {
    return false;
  }

  const bytes = new Uint8Array(await file.arrayBuffer());

  if (file.type === "application/pdf") {
    return (
      new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-"
    );
  }

  if (file.type === "image/jpeg") {
    return (
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (file.type === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  return false;
}

function logStorageError(
  label: string,
  error: StorageError
) {
  console.error(`[${label}]`, {
    message: error.message,
    name: error.name,
    statusCode: error.statusCode,
    error: error.error,
  });
}

// Menghapus file yang sudah terunggah jika proses gagal.
async function cleanupUploadedFiles(
  cvPath: string | null,
  ktpPath: string | null
) {
  if (!cvPath && !ktpPath) return;

  try {
    const supabase = createAdminClient();

    if (cvPath) {
      const { error } = await supabase.storage
        .from("member-cvs")
        .remove([cvPath]);

      if (error) {
        logStorageError("CV CLEANUP ERROR", error);
      }
    }

    if (ktpPath) {
      const { error } = await supabase.storage
        .from("member-ktps")
        .remove([ktpPath]);

      if (error) {
        logStorageError("KTP CLEANUP ERROR", error);
      }
    }
  } catch (error) {
    console.error("DOCUMENT CLEANUP ERROR:", error);
  }
}

export async function POST(request: NextRequest) {
  let uploadedCvPath: string | null = null;
  let uploadedKtpPath: string | null = null;

  try {
    // Pemeriksaan awal ukuran request.
    const contentLength = request.headers.get("content-length");

    if (contentLength) {
      const requestSize = Number(contentLength);

      if (
        !Number.isFinite(requestSize) ||
        requestSize > MAX_REQUEST_SIZE
      ) {
        return NextResponse.json(
          {
            error:
              "Total ukuran dokumen terlalu besar. Maksimal 5 MB untuk setiap file.",
          },
          { status: 413 }
        );
      }
    }

    // Membaca data formulir.
    const formData = await request.formData();

    const cv = formData.get("cv");
    const ktp = formData.get("ktp");

    if (!(cv instanceof File)) {
      return NextResponse.json(
        { error: "File CV wajib diunggah." },
        { status: 400 }
      );
    }

    if (!(ktp instanceof File)) {
      return NextResponse.json(
        { error: "Foto atau scan KTP wajib diunggah." },
        { status: 400 }
      );
    }

    // Validasi ukuran CV.
    if (cv.size === 0 || cv.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error:
            "Ukuran CV harus lebih dari 0 dan maksimal 5 MB.",
        },
        { status: 400 }
      );
    }

    // Validasi format CV.
    if (!validatePdf(cv)) {
      return NextResponse.json(
        { error: "CV harus menggunakan format PDF." },
        { status: 400 }
      );
    }

    // Validasi signature CV.
    const cvBytes = new Uint8Array(await cv.arrayBuffer());

    const cvSignature = new TextDecoder().decode(
      cvBytes.slice(0, 5)
    );

    if (cvSignature !== "%PDF-") {
      return NextResponse.json(
        {
          error: "File CV bukan dokumen PDF yang valid.",
        },
        { status: 400 }
      );
    }

    // Validasi ukuran KTP.
    if (ktp.size === 0 || ktp.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          error:
            "Ukuran KTP harus lebih dari 0 dan maksimal 5 MB.",
        },
        { status: 400 }
      );
    }

    // Validasi format dan signature KTP.
    if (!(await validateKtp(ktp))) {
      return NextResponse.json(
        {
          error:
            "KTP harus berupa JPG, JPEG, PNG, atau PDF yang valid.",
        },
        { status: 400 }
      );
    }

    // Membuat Supabase Admin Client.
    const supabase = createAdminClient();

    // Nama file acak agar tidak mudah ditebak.
    const cvPath = `pending/${crypto.randomUUID()}.pdf`;

    const ktpExtension = ktp.name
      .split(".")
      .pop()!
      .toLowerCase();

    const ktpPath = `pending/${crypto.randomUUID()}.${ktpExtension}`;

    // LANGKAH 1: Upload CV.
    const cvUpload = await supabase.storage
      .from("member-cvs")
      .upload(cvPath, cvBytes, {
        contentType: "application/pdf",
        cacheControl: "3600",
        upsert: false,
      });

    if (cvUpload.error) {
      logStorageError("CV UPLOAD ERROR", cvUpload.error);

      return NextResponse.json(
        {
          error: "Gagal menyimpan CV. Silakan coba kembali.",
          ...(process.env.NODE_ENV === "development"
            ? { debug: cvUpload.error.message }
            : {}),
        },
        { status: 500 }
      );
    }

    uploadedCvPath = cvPath;

    // LANGKAH 2: Upload KTP.
    const ktpBytes = new Uint8Array(await ktp.arrayBuffer());

    const ktpUpload = await supabase.storage
      .from("member-ktps")
      .upload(ktpPath, ktpBytes, {
        contentType: ktp.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (ktpUpload.error) {
      logStorageError("KTP UPLOAD ERROR", ktpUpload.error);

      // Hapus CV jika upload KTP gagal.
      await cleanupUploadedFiles(uploadedCvPath, null);

      uploadedCvPath = null;

      return NextResponse.json(
        {
          error: "Gagal menyimpan KTP. Silakan coba kembali.",
          ...(process.env.NODE_ENV === "development"
            ? { debug: ktpUpload.error.message }
            : {}),
        },
        { status: 500 }
      );
    }

    uploadedKtpPath = ktpPath;

    // Kedua dokumen berhasil diunggah.
    return NextResponse.json({
      success: true,
      cvPath,
      ktpPath,
    });
  } catch (error) {
    console.error("Upload dokumen anggota error:", error);

    // Bersihkan semua dokumen yang berhasil diunggah.
    await cleanupUploadedFiles(
      uploadedCvPath,
      uploadedKtpPath
    );

    return NextResponse.json(
      {
        error:
          "Terjadi kesalahan saat mengunggah dokumen.",
        ...(process.env.NODE_ENV === "development"
          ? {
              debug:
                error instanceof Error
                  ? error.message
                  : String(error),
            }
          : {}),
      },
      { status: 500 }
    );
  }
}
