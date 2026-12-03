"use client";

import Link from "next/link";
import { ArrowLeft, Code2, Cpu, ExternalLink, FileText, Package, ScanText, Sparkles } from "lucide-react";
import { OcrInterface } from "@/components/lab/ocr-interface";
import { SiteLogo } from "@/components/site-logo";
import { PageControls } from "@/components/page-controls";
import { FadeIn } from "@/components/motion/fade-in";
import { GithubIcon } from "@/components/icons/social-icons";
import { useLocale } from "@/lib/i18n/locale-context";

const DESC = {
  id: "Ekstraksi teks dan data terstruktur dari foto struk, KTP, MyKad, paspor, dan screenshot landing page. Dibangun dengan @dmsandhika/ocr-client, library OCR buatan saya sendiri (Tesseract), berjalan lokal di server tanpa API berbayar.",
  en: "Text and structured-data extraction from receipts, Indonesian KTP, MyKad, passports, and landing-page screenshots. Built with @dmsandhika/ocr-client, my own OCR library (Tesseract), running locally on the server with no paid API.",
  ar: "استخراج النص والبيانات المنظمة من الفواتير وبطاقات الهوية وجوازات السفر ولقطات الشاشة، مبني بمكتبة @dmsandhika/ocr-client وهي مكتبة OCR من تطويري الخاص (Tesseract)، ويعمل محليًا على الخادم دون واجهة مدفوعة.",
  jv: "Ekstraksi teks lan data terstruktur saka nota, KTP, MyKad, paspor, lan screenshot landing page. Digawe nganggo @dmsandhika/ocr-client, library OCR gawenanku dhewe (Tesseract), mlaku lokal ing server tanpa API mbayar.",
};

const CREDIT = {
  id: { badge: "Library buatan sendiri", text: "Seluruh proses OCR di halaman ini memakai @dmsandhika/ocr-client, library open source yang saya buat dan rilis di npm." },
  en: { badge: "Built by me", text: "All OCR on this page runs on @dmsandhika/ocr-client, an open-source library I built and published on npm." },
  ar: { badge: "من تطويري", text: "كل عمليات OCR في هذه الصفحة تعمل بمكتبة @dmsandhika/ocr-client، وهي مكتبة مفتوحة المصدر قمت بتطويرها ونشرها على npm." },
  jv: { badge: "Gawenanku dhewe", text: "Kabeh proses OCR ing kaca iki nganggo @dmsandhika/ocr-client, library open source sing tak gawe lan tak rilis ing npm." },
};
const NPM_URL = "https://www.npmjs.com/package/@dmsandhika/ocr-client";
const REPO_URL = "https://github.com/dmsandhika/OCR-Service";

const FLOW = [
  "Browser: pilih jenis dokumen + unggah gambar (maks. 8 MB)",
  "POST /api/ocr (Route Handler Node.js): validasi tipe, ukuran, dan rate limit per IP",
  "OcrClient.scan(): preprocessing sharp, Tesseract (ind + eng + msa), lalu parser per dokumen",
  "Respons JSON: teks mentah, akurasi, dan field terstruktur ditampilkan di UI",
];

const NOTES = [
  "Mode lokal butuh runtime Node.js dan ±80 MB dependensi (sharp + WASM Tesseract); di Vercel gratis bisa terlalu besar.",
  "Isi OCR_BASE_URL dan OCR_API_KEY untuk otomatis beralih ke OCR Service yang di-host (kode yang sama, tanpa perubahan).",
  "Worker Tesseract dipakai ulang antar request, jadi scan pertama sedikit lebih lambat.",
  "Gambar hanya diproses di memori dan tidak disimpan.",
];

export default function OcrScannerPage() {
  const { locale, t } = useLocale();

  return (
    <main className="relative min-h-screen bg-background px-6 py-20 text-foreground sm:px-10">
      <SiteLogo />
      <PageControls />

      <div className="mx-auto max-w-5xl space-y-12">
        <FadeIn>
          <Link
            href="/lab"
            className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-muted-foreground uppercase transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" />
            <span>{t("lab.backHub")}</span>
          </Link>
        </FadeIn>

        <FadeIn className="space-y-4 border-b border-border pb-8">
          <div className="flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ScanText className="size-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-primary">EXP-06</span>
                <span className="rounded-full bg-g-green/15 px-2 py-0.5 font-mono text-[0.65rem] font-semibold text-g-green uppercase">
                  ● LIVE
                </span>
              </div>
              <h1 className="mt-1 font-display text-2xl text-foreground sm:text-3xl">OCR Scanner</h1>
            </div>
          </div>

          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {DESC[locale] || DESC.id}
          </p>

          <div className="flex flex-wrap gap-2 pt-2 font-mono text-xs">
            {[
              [Cpu, "Tesseract.js"],
              [Code2, "@dmsandhika/ocr-client"],
              [FileText, "KTP · MyKad · Paspor · Struk"],
            ].map(([Icon, label]) => {
              const I = Icon as typeof Cpu;
              return (
                <span
                  key={label as string}
                  className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-[0.65rem] tracking-wider text-foreground uppercase"
                >
                  <I className="size-3 text-primary" /> {label as string}
                </span>
              );
            })}
          </div>
        </FadeIn>

        <FadeIn>
          <div className="pixel-box flex flex-col gap-4 bg-g-blue/8 p-5 sm:flex-row sm:items-center sm:p-6">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-g-blue/15 text-g-blue">
              <Package className="size-6" />
            </span>
            <div className="min-w-0 flex-1 space-y-1.5">
              <span className="inline-block rounded-full bg-g-yellow/30 px-2.5 py-0.5 font-mono text-[0.65rem] font-semibold tracking-wider uppercase">
                {(CREDIT[locale] || CREDIT.id).badge}
              </span>
              <p className="text-sm leading-relaxed sm:text-base">{(CREDIT[locale] || CREDIT.id).text}</p>
              <code className="inline-block rounded-lg bg-muted px-2.5 py-1 font-mono text-xs">
                npm i @dmsandhika/ocr-client
              </code>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <a
                href={NPM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="pixel-hover inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                npm <ExternalLink className="size-3.5" />
              </a>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="pixel-hover inline-flex items-center gap-1.5 rounded-full bg-card px-4 py-2 text-sm font-medium ring-1 ring-border"
              >
                <GithubIcon className="size-4" /> GitHub
              </a>
            </div>
          </div>
        </FadeIn>

        <FadeIn className="space-y-4">
          <h2 className="flex items-center gap-2 font-display text-xl">
            <Sparkles className="size-5 text-primary" />
            {t("lab.liveDemo")}
          </h2>
          <OcrInterface />
        </FadeIn>

        <FadeIn className="grid gap-6 md:grid-cols-2">
          <div className="pixel-box space-y-3 p-6">
            <h3 className="font-display text-lg">{t("lab.dataFlow")}</h3>
            <ol className="space-y-2 text-sm text-muted-foreground">
              {FLOW.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/12 font-mono text-xs text-primary">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="pixel-box space-y-3 p-6">
            <h3 className="font-display text-lg">{t("lab.challenges")}</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {NOTES.map((n, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-g-green" />
                  <span>{n}</span>
                </li>
              ))}
            </ul>
          </div>
        </FadeIn>
      </div>
    </main>
  );
}
