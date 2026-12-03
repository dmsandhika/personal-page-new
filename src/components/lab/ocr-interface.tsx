"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  FileText,
  Loader2,
  ScanText,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DocType = "struk" | "ktp" | "ic" | "passport" | "landing_page";

const TYPES: { value: DocType; label: string; hint: string }[] = [
  { value: "struk", label: "Struk / Receipt", hint: "Toko, tanggal, item, total" },
  { value: "ktp", label: "KTP", hint: "NIK, nama, alamat, dst." },
  { value: "ic", label: "MyKad (IC Malaysia)", hint: "No. IC, nama, alamat" },
  { value: "passport", label: "Paspor", hint: "MRZ + zona visual" },
  { value: "landing_page", label: "Screenshot Landing Page", hint: "CTA, harga, kontak" },
];

type OcrResponse = {
  text: string;
  confidence: number;
  type: DocType;
  fields: Record<string, unknown> | null;
  mode: "local" | "remote";
  ms: number;
};

// Label ramah untuk field umum; field lain tampil apa adanya.
const FIELD_LABELS: Record<string, string> = {
  merchant: "Toko",
  date: "Tanggal",
  dateIso: "Tanggal (ISO)",
  time: "Jam",
  items: "Item",
  subtotal: "Subtotal",
  discount: "Diskon",
  tax: "Pajak",
  total: "Total",
  paid: "Dibayar",
  change: "Kembalian",
  paymentMethod: "Metode bayar",
  nik: "NIK",
  nama: "Nama",
  tempatTglLahir: "Tempat/Tgl lahir",
  jenisKelamin: "Jenis kelamin",
  golDarah: "Gol. darah",
  alamat: "Alamat",
  rtRw: "RT/RW",
  kelDesa: "Kel/Desa",
  kecamatan: "Kecamatan",
  agama: "Agama",
  statusPerkawinan: "Status",
  pekerjaan: "Pekerjaan",
  kewarganegaraan: "Kewarganegaraan",
  berlakuHingga: "Berlaku hingga",
};

const HIDDEN = new Set(["inferredFromNik", "meta"]);

function isEmpty(v: unknown) {
  return v == null || v === "" || (Array.isArray(v) && v.length === 0);
}

function Value({ v }: { v: unknown }) {
  if (Array.isArray(v)) {
    return (
      <ul className="space-y-1">
        {v.map((item, i) => (
          <li key={i} className="flex justify-between gap-4">
            {typeof item === "object" && item ? (
              <>
                <span>{String((item as Record<string, unknown>).name ?? JSON.stringify(item))}</span>
                {"price" in item && (
                  <span className="font-mono tabular-nums">{String((item as Record<string, unknown>).price)}</span>
                )}
              </>
            ) : (
              <span>{String(item)}</span>
            )}
          </li>
        ))}
      </ul>
    );
  }
  if (typeof v === "object" && v) {
    return <span className="font-mono text-xs">{JSON.stringify(v)}</span>;
  }
  return <span>{String(v)}</span>;
}

export function OcrInterface() {
  const [type, setType] = useState<DocType>("struk");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [drag, setDrag] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<OcrResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Bebaskan URL pratinjau lama saat diganti / komponen dilepas.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const pick = useCallback((f: File | undefined | null) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("File harus berupa gambar (JPG, PNG, WEBP).");
      return;
    }
    if (f.size > 8 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 8 MB.");
      return;
    }
    setError("");
    setResult(null);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }, []);

  async function scan() {
    if (!file) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("type", type);
      const res = await fetch("/api/ocr", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memproses gambar.");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setFile(null);
    setPreview("");
    setResult(null);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  async function copyJson() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(result.fields ?? { text: result.text }, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard bisa diblokir */
    }
  }

  // Urutkan sesuai FIELD_LABELS (toko dulu, total dsb.); field lain di belakang.
  const order = Object.keys(FIELD_LABELS);
  const rank = (k: string) => (order.includes(k) ? order.indexOf(k) : order.length);
  const entries = Object.entries(result?.fields ?? {})
    .filter(([k, v]) => !HIDDEN.has(k) && !isEmpty(v))
    .sort(([a], [b]) => rank(a) - rank(b));
  const activeType = TYPES.find((t) => t.value === type)!;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Input */}
      <div className="pixel-box space-y-5 p-5 sm:p-6">
        <div>
          <p className="mb-2 font-mono text-xs tracking-wider text-muted-foreground uppercase">
            Jenis dokumen
          </p>
          <div className="flex flex-wrap gap-2">
            {TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => {
                  setType(t.value);
                  setResult(null);
                }}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  t.value === type
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground ring-1 ring-border hover:text-foreground"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Diekstrak: {activeType.hint}</p>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            pick(e.dataTransfer.files?.[0]);
          }}
          onClick={() => !file && inputRef.current?.click()}
          className={cn(
            "relative flex min-h-64 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition-colors",
            drag ? "border-primary bg-primary/8" : "border-border bg-muted/40",
            !file && "cursor-pointer hover:border-primary/60"
          )}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Pratinjau dokumen" className="max-h-96 w-full object-contain" />
          ) : (
            <div className="flex flex-col items-center gap-2 p-6 text-center">
              <UploadCloud className="size-9 text-primary" />
              <p className="font-medium">Seret gambar ke sini atau klik untuk memilih</p>
              <p className="text-xs text-muted-foreground">JPG / PNG / WEBP, maksimal 8 MB</p>
            </div>
          )}
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/70 backdrop-blur-sm">
              <Loader2 className="size-7 animate-spin text-primary" />
              <p className="text-sm">Membaca dokumen…</p>
            </div>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => pick(e.target.files?.[0])}
        />

        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={scan} disabled={!file || loading} className="h-10 px-5">
            <ScanText className="size-4" />
            {loading ? "Memproses…" : "Scan dokumen"}
          </Button>
          {file && (
            <Button variant="ghost" onClick={reset} disabled={loading} className="h-10">
              <Trash2 className="size-4" />
              Ganti gambar
            </Button>
          )}
        </div>

        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-g-green" />
          Gambar hanya diproses di memori server dan tidak disimpan. Tetap hindari mengunggah dokumen
          pribadi yang asli; pakai contoh atau data samaran.
        </p>
      </div>

      {/* Hasil */}
      <div className="pixel-box space-y-4 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 font-display text-xl">
            <FileText className="size-5 text-primary" />
            Hasil
          </h3>
          {result && (
            <Button variant="outline" size="sm" onClick={copyJson}>
              {copied ? <Check className="size-3.5 text-g-green" /> : <Copy className="size-3.5" />}
              {copied ? "Tersalin" : "Salin JSON"}
            </Button>
          )}
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {error}
          </div>
        )}

        {!result && !error && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-2 text-center text-muted-foreground">
            <ScanText className="size-9 opacity-40" />
            <p className="text-sm">Unggah gambar lalu tekan “Scan dokumen” untuk melihat hasilnya di sini.</p>
          </div>
        )}

        {result && (
          <>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-g-green/15 px-2.5 py-1 font-medium text-g-green">
                Akurasi {Math.round(result.confidence)}%
              </span>
              <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">{result.ms} ms</span>
              <span className="rounded-full bg-g-blue/15 px-2.5 py-1 text-g-blue">
                {result.mode === "local" ? "OCR lokal (Tesseract)" : "OCR Service"}
              </span>
            </div>

            {entries.length > 0 ? (
              <dl className="divide-y divide-border rounded-2xl bg-muted/40 px-4">
                {entries.map(([k, v]) => (
                  <div key={k} className="grid gap-1 py-3 text-sm sm:grid-cols-[9rem_1fr] sm:gap-4">
                    <dt className="font-mono text-xs tracking-wide text-muted-foreground uppercase">
                      {FIELD_LABELS[k] ?? k}
                    </dt>
                    <dd className="min-w-0 break-words">
                      <Value v={v} />
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="rounded-xl bg-g-yellow/20 p-3 text-sm">
                Tidak ada field terstruktur yang terbaca. Coba foto yang lebih terang dan tegak lurus.
              </p>
            )}

            <details className="group rounded-2xl bg-muted/40 p-4">
              <summary className="cursor-pointer font-mono text-xs tracking-wide text-muted-foreground uppercase">
                Teks mentah
              </summary>
              <pre className="mt-3 max-h-64 overflow-auto font-mono text-xs leading-relaxed whitespace-pre-wrap">
                {result.text}
              </pre>
            </details>
            <p className="text-xs text-muted-foreground">
              Diproses oleh{" "}
              <a
                href="https://www.npmjs.com/package/@dmsandhika/ocr-client"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary hover:underline"
              >
                @dmsandhika/ocr-client
              </a>{" "}
              (library buatan sendiri).
            </p>
          </>
        )}
      </div>
    </div>
  );
}
