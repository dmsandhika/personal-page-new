import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // OCR (Tesseract WASM + sharp) harus jalan sebagai package Node biasa,
  // bukan di-bundle, dan file data bahasanya ikut ke build serverless.
  serverExternalPackages: ["@dmsandhika/ocr-client", "tesseract.js", "sharp"],
  // Worker Tesseract dimuat dinamis (worker thread), jadi nft tidak melihat
  // require()-nya. Sertakan manual semua dependensi runtime agar ikut ke
  // fungsi serverless (kalau tidak: "Cannot find module 'bmp-js'").
  outputFileTracingIncludes: {
    "/api/ocr": [
      "./node_modules/@dmsandhika/ocr-client/**/*",
      "./node_modules/tesseract.js/**/*",
      "./node_modules/tesseract.js-core/**/*",
      "./node_modules/bmp-js/**/*",
      "./node_modules/idb-keyval/**/*",
      "./node_modules/is-url/**/*",
      "./node_modules/node-fetch/**/*",
      "./node_modules/whatwg-url/**/*",
      "./node_modules/tr46/**/*",
      "./node_modules/webidl-conversions/**/*",
      "./node_modules/regenerator-runtime/**/*",
      "./node_modules/wasm-feature-detect/**/*",
      "./node_modules/zlibjs/**/*",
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
