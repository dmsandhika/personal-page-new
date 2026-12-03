import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // OCR (Tesseract WASM + sharp) harus jalan sebagai package Node biasa,
  // bukan di-bundle, dan file data bahasanya ikut ke build serverless.
  serverExternalPackages: ["@dmsandhika/ocr-client", "tesseract.js", "sharp"],
  outputFileTracingIncludes: {
    "/api/ocr": [
      "./node_modules/@dmsandhika/ocr-client/**/*",
      "./node_modules/tesseract.js/**/*",
      "./node_modules/tesseract.js-core/**/*",
    ],
  },
  experimental: {
    serverActions: {
      // Gambar dikompres di browser sebelum upload (lihat lib/compress-image.ts),
      // jadi body biasanya kecil. Limit dinaikkan sebagai headroom kalau kompresi
      // gagal untuk file sangat besar, biar errornya jelas dari validasi upload.
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
