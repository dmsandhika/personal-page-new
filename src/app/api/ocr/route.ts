import { NextRequest, NextResponse } from "next/server";
import { OcrClient, OcrError, type DocumentType } from "@dmsandhika/ocr-client";

export const runtime = "nodejs";

const ALLOWED_TYPES: DocumentType[] = ["ktp", "ic", "passport", "struk", "landing_page"];
const MAX_SIZE = 8 * 1024 * 1024; // 8MB

export async function POST(req: NextRequest) {
  const baseUrl = process.env.OCR_BASE_URL;
  const apiKey = process.env.OCR_API_KEY;

  if (!baseUrl || !apiKey) {
    return NextResponse.json(
      {
        error: "OCR service belum dikonfigurasi",
        message: "Set OCR_BASE_URL dan OCR_API_KEY di environment variables (.env.local).",
        isMissingKey: true,
      },
      { status: 503 }
    );
  }

  try {
    const form = await req.formData();
    const file = form.get("file");
    const type = String(form.get("type") || "struk") as DocumentType;

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "File gambar wajib diunggah." }, { status: 400 });
    }
    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "File harus berupa gambar." }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "Ukuran gambar maksimal 8MB." }, { status: 413 });
    }
    if (!ALLOWED_TYPES.includes(type)) {
      return NextResponse.json({ error: "Tipe dokumen tidak valid." }, { status: 400 });
    }

    // API key tetap di server — tidak pernah dikirim ke browser.
    const client = new OcrClient({ baseUrl, apiKey });
    const result = await client.scan(file, { type, filename: file.name });

    return NextResponse.json(result);
  } catch (err: unknown) {
    if (err instanceof OcrError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 502 }
      );
    }
    console.error("POST /api/ocr error:", err);
    return NextResponse.json({ error: "Gagal memproses OCR." }, { status: 500 });
  }
}
