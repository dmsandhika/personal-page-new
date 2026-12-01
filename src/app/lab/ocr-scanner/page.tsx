"use client";

import Link from "next/link";
import { ArrowLeft, ScanText, Sparkles, Code2, ShieldCheck, CheckCircle2, Layers } from "lucide-react";
import { OcrInterface } from "@/components/lab/ocr-interface";
import { SiteLogo } from "@/components/site-logo";
import { PageControls } from "@/components/page-controls";
import { FadeIn } from "@/components/motion/fade-in";
import { useLocale } from "@/lib/i18n/locale-context";

const CONTENT = {
  headerDesc: {
    id: "Unggah foto KTP, MyKad, paspor, struk, atau screenshot landing page dan dapatkan teks serta data terstruktur lewat OCR Service menggunakan package @dmsandhika/ocr-client.",
    en: "Upload a photo of a KTP, MyKad, passport, receipt, or landing page screenshot and get text plus structured data from the OCR Service via the @dmsandhika/ocr-client package.",
    ar: "ارفع صورة بطاقة هوية أو جواز سفر أو إيصال واحصل على النص والبيانات المنسقة عبر خدمة OCR باستخدام حزمة @dmsandhika/ocr-client.",
    jv: "Unggah foto KTP, MyKad, paspor, nota, utawa screenshot landing page lan entuk teks lan data terstruktur liwat OCR Service nganggo package @dmsandhika/ocr-client.",
  },
  flow: {
    id: "Browser (upload gambar)\n  │\n  ▼\n[ Next.js API Route /api/ocr ]  ← OCR_API_KEY hanya ada di server\n  │  OcrClient.scan(file, { type })\n  ▼\n[ OCR Service ]\n  │\n  ▼\ntext + confidence + fields (terstruktur)\n  │\n  ▼\nUI: tabel field, raw text, copy JSON",
    en: "Browser (image upload)\n  │\n  ▼\n[ Next.js API Route /api/ocr ]  ← OCR_API_KEY stays on the server\n  │  OcrClient.scan(file, { type })\n  ▼\n[ OCR Service ]\n  │\n  ▼\ntext + confidence + structured fields\n  │\n  ▼\nUI: field table, raw text, copy JSON",
  },
  challenges: {
    id: [
      "Keamanan: API key OCR disimpan di server dan dipanggil lewat route handler, tidak pernah dikirim ke browser.",
      "Validasi: tipe file, ukuran maksimal 8MB, dan tipe dokumen divalidasi di server.",
      "Graceful fallback: bila OCR_BASE_URL / OCR_API_KEY belum diset, UI menampilkan pesan yang jelas.",
    ],
    en: [
      "Security: the OCR API key lives on the server and is used via a route handler, never sent to the browser.",
      "Validation: file type, 8MB size cap, and document type are validated server-side.",
      "Graceful fallback: if OCR_BASE_URL / OCR_API_KEY is missing, the UI shows a clear message.",
    ],
  },
};

export default function OcrScannerPage() {
  const { locale, t } = useLocale();
  const lang = locale === "en" ? "en" : "id";

  return (
    <main className="relative min-h-screen bg-background text-foreground py-20 px-6 sm:px-10">
      <SiteLogo />
      <PageControls />

      <div className="mx-auto max-w-5xl space-y-12">
        <FadeIn>
          <Link
            href="/lab"
            className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-primary transition-colors uppercase tracking-wider"
          >
            <ArrowLeft className="size-4" />
            <span>{t("lab.backHub")}</span>
          </Link>
        </FadeIn>

        <FadeIn className="space-y-4 border-b border-border pb-8">
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shrink-0">
              <ScanText className="size-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-primary">EXP-08</span>
                <span className="text-[0.65rem] font-mono font-semibold px-2 py-0.5 rounded-full uppercase border border-primary/40 bg-primary/10 text-primary">
                  ● LIVE
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground mt-1">
                OCR Scanner
              </h1>
            </div>
          </div>
          <p className="text-muted-foreground text-base sm:text-lg leading-relaxed max-w-3xl">
            {CONTENT.headerDesc[locale] || CONTENT.headerDesc.id}
          </p>
          <div className="flex flex-wrap gap-2 pt-2 font-mono text-xs">
            <span className="px-3 py-1 rounded-md border border-border bg-muted/40 text-foreground flex items-center gap-1.5 uppercase tracking-wider text-[0.65rem]">
              <ScanText className="size-3 text-primary" /> @dmsandhika/ocr-client
            </span>
            <span className="px-3 py-1 rounded-md border border-border bg-muted/40 text-foreground flex items-center gap-1.5 uppercase tracking-wider text-[0.65rem]">
              <Code2 className="size-3 text-primary" /> Next.js Route Handler
            </span>
          </div>
        </FadeIn>

        <FadeIn className="space-y-4">
          <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
            <Sparkles className="size-5 text-primary" />
            {t("lab.liveDemo")}
          </h2>
          <OcrInterface />
        </FadeIn>

        <FadeIn className="space-y-6 pt-8 border-t border-border">
          <h2 className="font-display text-2xl font-bold text-foreground flex items-center gap-2.5">
            <Layers className="size-6 text-primary" />
            {t("lab.techOverview")}
          </h2>

          <div className="p-6 rounded-xl bg-card text-card-foreground border border-border space-y-4">
            <h3 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
              <Code2 className="size-5 text-primary" />
              {t("lab.dataFlow")}
            </h3>
            <div className="bg-muted/60 p-6 rounded-lg border border-border font-mono text-xs text-foreground leading-relaxed overflow-x-auto">
              <pre>{CONTENT.flow[lang]}</pre>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-card text-card-foreground border border-border space-y-4">
            <h3 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
              <ShieldCheck className="size-5 text-primary" />
              {t("lab.challenges")}
            </h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {CONTENT.challenges[lang].map((c) => (
                <li key={c} className="flex items-start gap-2.5">
                  <CheckCircle2 className="size-4 text-primary shrink-0 mt-0.5" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </FadeIn>
      </div>
    </main>
  );
}
