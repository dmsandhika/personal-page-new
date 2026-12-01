"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Check, Copy, Loader2, ScanText, Upload } from "lucide-react";

type DocType = "struk" | "ktp" | "ic" | "passport" | "landing_page";

interface OcrResponse {
  text: string;
  confidence: number;
  type?: string;
  fields?: Record<string, unknown>;
}

const DOC_TYPES: { value: DocType; label: string }[] = [
  { value: "struk", label: "Struk / Receipt" },
  { value: "ktp", label: "KTP" },
  { value: "ic", label: "MyKad (IC)" },
  { value: "passport", label: "Paspor" },
  { value: "landing_page", label: "Landing Page" },
];

function formatValue(v: unknown): string {
  if (v === null || v === undefined || v === "") return "-";
  if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") return String(v);
  return JSON.stringify(v);
}

export function OcrInterface() {
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<DocType>("struk");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OcrResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const onPick = (f: File | null) => {
    setFile(f);
    setResult(null);
    setError(null);
  };

  const scan = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("type", type);
      const res = await fetch("/api/ocr", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || data.error || "Gagal memproses OCR.");
      }
      setResult(data as OcrResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  const copyJson = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(result.fields ?? result, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard bisa diblokir; abaikan */
    }
  };

  const fields = result?.fields ? Object.entries(result.fields) : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Input */}
      <div className="p-5 rounded-xl border border-border bg-card space-y-4">
        <div className="flex flex-wrap gap-2">
          {DOC_TYPES.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => setType(d.value)}
              className={`px-3 py-1.5 rounded-md border font-mono text-xs transition-colors ${
                type === d.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full min-h-56 items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 hover:border-primary/60 transition-colors overflow-hidden"
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Preview" className="max-h-80 w-auto object-contain" />
          ) : (
            <span className="flex flex-col items-center gap-2 text-muted-foreground font-mono text-xs">
              <Upload className="size-6 text-primary" />
              Klik untuk upload gambar (maks 8MB)
            </span>
          )}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => onPick(e.target.files?.[0] ?? null)}
        />

        <button
          type="button"
          onClick={scan}
          disabled={!file || loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50 transition-opacity"
        >
          {loading ? <Loader2 className="size-4 animate-spin" /> : <ScanText className="size-4" />}
          {loading ? "Memproses..." : "Scan Dokumen"}
        </button>

        {error && (
          <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
            <AlertCircle className="size-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Result */}
      <div className="p-5 rounded-xl border border-border bg-card space-y-4 min-h-64">
        {!result ? (
          <p className="font-mono text-xs text-muted-foreground">
            Hasil ekstraksi akan muncul di sini.
          </p>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">
                Confidence: {Math.round((result.confidence <= 1 ? result.confidence * 100 : result.confidence))}%
              </span>
              <button
                type="button"
                onClick={copyJson}
                className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied ? "Tersalin" : "Copy JSON"}
              </button>
            </div>

            {fields.length > 0 && (
              <dl className="divide-y divide-border rounded-md border border-border text-sm">
                {fields.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-3 gap-3 px-3 py-2">
                    <dt className="font-mono text-xs text-muted-foreground break-words">{k}</dt>
                    <dd className="col-span-2 text-foreground break-words whitespace-pre-wrap">
                      {formatValue(v)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="space-y-1.5">
              <div className="font-mono text-xs text-primary uppercase tracking-wider font-semibold">
                Raw Text
              </div>
              <pre className="max-h-64 overflow-auto rounded-md bg-muted/60 p-3 font-mono text-xs text-foreground whitespace-pre-wrap">
                {result.text || "-"}
              </pre>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
