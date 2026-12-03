import { NextRequest, NextResponse } from "next/server";
import { OcrClient, OcrError, type DocumentType } from "@dmsandhika/ocr-client";

export const runtime = "nodejs";
export const maxDuration = 60;

const TYPES: DocumentType[] = ["struk", "ktp", "ic", "passport", "landing_page"];
const MAX_BYTES = 8 * 1024 * 1024; // sama dengan batas OCR Service
const RATE_LIMIT = 8; // scan per menit per IP
const MAX_CONCURRENT = 2;

// Satu client dipakai ulang (worker Tesseract tetap hidup antar request).
// Bila OCR_BASE_URL + OCR_API_KEY diisi, pakai OCR Service yang di-host;
// kalau tidak, OCR jalan lokal di proses server ini.
const g = globalThis as unknown as {
  __ocr?: OcrClient;
  __ocrHits?: Map<string, number[]>;
  __ocrActive?: number;
};

function getClient() {
  if (!g.__ocr) {
    const baseUrl = process.env.OCR_BASE_URL;
    const apiKey = process.env.OCR_API_KEY;
    g.__ocr = baseUrl && apiKey ? new OcrClient({ baseUrl, apiKey }) : new OcrClient();
  }
  return g.__ocr;
}

function rateLimited(ip: string) {
  const hits: Map<string, number[]> = (g.__ocrHits ??= new Map<string, number[]>());
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan. Coba lagi sebentar lagi." },
      { status: 429 }
    );
  }
  if ((g.__ocrActive ?? 0) >= MAX_CONCURRENT) {
    return NextResponse.json({ error: "Server OCR sedang sibuk, coba beberapa detik lagi." }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Request tidak valid." }, { status: 400 });
  }

  const file = form.get("file");
  const type = String(form.get("type") ?? "struk") as DocumentType;

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Pilih file gambar terlebih dahulu." }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File harus berupa gambar (JPG, PNG, WEBP)." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Ukuran gambar maksimal 8 MB." }, { status: 413 });
  }
  if (!TYPES.includes(type)) {
    return NextResponse.json({ error: "Jenis dokumen tidak didukung." }, { status: 400 });
  }

  g.__ocrActive = (g.__ocrActive ?? 0) + 1;
  const started = Date.now();
  try {
    const client = getClient();
    // Gambar hanya diproses di memori, tidak disimpan.
    const bytes = new Uint8Array(await file.arrayBuffer());
    const result = await client.scan(bytes, { type, filename: file.name });
    return NextResponse.json({
      text: result.text,
      confidence: result.confidence,
      type: result.type ?? type,
      fields: result.fields ?? null,
      mode: client.mode,
      ms: Date.now() - started,
    });
  } catch (err) {
    if (err instanceof OcrError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.statusCode >= 400 && err.statusCode < 600 ? err.statusCode : 502 }
      );
    }
    console.error("OCR error:", err);
    return NextResponse.json({ error: "Gagal memproses gambar. Coba foto yang lebih jelas." }, { status: 500 });
  } finally {
    g.__ocrActive = Math.max(0, (g.__ocrActive ?? 1) - 1);
  }
}
