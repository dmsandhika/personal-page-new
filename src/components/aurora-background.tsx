"use client";

import { usePathname } from "next/navigation";
import { ScrollProgress } from "@/components/fx/scroll-progress";
import { PacmanWanderer } from "@/components/fx/pacman-wanderer";

// Lapisan latar global: kisi pixel + beberapa balok pixel 4 warna melayang,
// plus bar progres scroll. Semuanya di belakang konten & tidak menangkap klik.
const BLOCKS = [
  { c: "bg-g-blue", s: "size-6", x: "8%", y: "18%", d: "0s" },
  { c: "bg-g-red", s: "size-4", x: "88%", y: "12%", d: "0.6s" },
  { c: "bg-g-yellow", s: "size-8", x: "92%", y: "62%", d: "1.2s" },
  { c: "bg-g-green", s: "size-5", x: "4%", y: "70%", d: "1.8s" },
  { c: "bg-g-red", s: "size-3", x: "50%", y: "86%", d: "0.9s" },
  { c: "bg-g-blue", s: "size-3", x: "70%", y: "35%", d: "2.1s" },
];

export function AuroraBackground() {
  // Panel admin tidak memakai dekorasi situs publik.
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <ScrollProgress />
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-20 overflow-hidden">
        <div className="pixel-grid absolute inset-0 opacity-60 dark:opacity-40" />
        <PacmanWanderer />
        {BLOCKS.map((b, i) => (
          <span
            key={i}
            className={`pixel-float absolute rounded-md opacity-25 dark:opacity-30 ${b.c} ${b.s}`}
            style={{ left: b.x, top: b.y, animationDelay: b.d }}
          />
        ))}
      </div>
    </>
  );
}
