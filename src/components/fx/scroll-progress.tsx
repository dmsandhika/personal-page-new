"use client";

import { motion, useScroll } from "framer-motion";

// Bar progres scroll: strip 4 warna Google, terisi mengikuti scroll.
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-1 bg-transparent">
      <motion.div
        style={{ scaleX: scrollYProgress }}
        className="google-strip h-full origin-left rtl:origin-right"
      />
    </div>
  );
}
