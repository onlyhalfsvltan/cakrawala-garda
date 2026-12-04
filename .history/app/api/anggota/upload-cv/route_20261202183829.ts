
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("cv");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File CV wajib diunggah." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Ukuran CV harus lebih dari 0 dan maksimal 5 MB." },
        { status: 400 }
      );
    }

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      return NextResponse.json(
        { error: "CV harus menggunakan format PDF." },
        { status: 400 }
      );
    }

    const fileBytes = new Uint8Array(await file.arrayBuffer());
    const signature = new TextDecoder().decode(fileBytes.slice(0, 5));

    if (signature !== "%PDF-") {
      return NextResponse.json(
        { error: "File yang diunggah bukan dokumen PDF yang valid." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const filePath = `pending/${crypto.randomUUID()}.pdf`;

    const { error: uploadError } = await supabase.storage
      .from("member-cvs")
      .upload(filePath, fileBytes, {
        contentType: "application/pdf",
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("CV upload error:", uploadError);

      return NextResponse.json(
        { error: "Gagal menyimpan CV. Silakan coba kembali." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      cvPath: filePath,
    });
  } catch (error) {
    console.error("Upload CV API error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengunggah CV." },
      { status: 500 }
    );
  }
}
