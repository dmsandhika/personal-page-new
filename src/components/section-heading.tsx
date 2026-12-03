"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const COLORS = ["bg-g-blue", "bg-g-red", "bg-g-yellow", "bg-g-green"];
const SOFT = [
  "bg-g-blue/15 text-g-blue",
  "bg-g-red/15 text-g-red",
  "bg-g-yellow/25 text-[#a06a00] dark:text-g-yellow",
  "bg-g-green/15 text-g-green",
];

// Judul section: label level "01/06" bergaya HUD, judul pixel, dan garis
// putus-putus 4 warna yang muncul per blok saat masuk viewport.
export function SectionHeading({
  children,
  number,
  total = "06",
  align = "left",
  className,
}: {
  children: React.ReactNode;
  number?: string;
  total?: string;
  align?: "left" | "center";
  className?: string;
}) {
  const center = align === "center";
  const idx = number ? (parseInt(number, 10) - 1) % COLORS.length : 0;
  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-4",
        center ? "items-center text-center" : "items-start",
        className
      )}
    >
      {number && (
        <span
          className={cn(
            "inline-block rounded-full px-3 py-1 font-mono text-xs tracking-widest",
            SOFT[idx]
          )}
        >
          {number} / {total}
        </span>
      )}
      <motion.h2
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="font-display text-3xl leading-tight sm:text-5xl"
      >
        {children}
      </motion.h2>
      <div className={cn("flex w-full max-w-sm gap-1.5", center && "max-w-xs")} aria-hidden>
        {COLORS.map((c, i) => (
          <motion.span
            key={c}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: 0.15 + i * 0.1 }}
            className={cn("h-1.5 flex-1 origin-left rounded-full rtl:origin-right", c)}
          />
        ))}
      </div>
    </div>
  );
}
