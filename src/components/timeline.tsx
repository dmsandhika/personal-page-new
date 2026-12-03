"use client";

import { useRef } from "react";
import { motion, useScroll } from "framer-motion";
import { FadeIn } from "@/components/motion/fade-in";

// Garis timeline yang terisi mengikuti scroll.
export function Timeline({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.7", "end 0.6"] });
  const scaleY = scrollYProgress;

  return (
    <div ref={ref} className="relative space-y-6">
      <div className="absolute inset-y-0 inset-s-0 w-0.5 bg-border" aria-hidden />
      <motion.div
        aria-hidden
        style={{ scaleY }}
        className="google-strip absolute inset-y-0 inset-s-0 w-0.5 origin-top"
      />
      {children}
    </div>
  );
}

export function TimelineItem({
  period,
  badge,
  title,
  subtitle,
  meta,
  description,
  logo,
  delay = 0,
}: {
  period: string;
  badge: string;
  title: string;
  subtitle: string;
  meta?: string | null;
  description?: string | null;
  logo?: string | null;
  delay?: number;
}) {
  return (
    <FadeIn delay={delay}>
      <div className="group relative ps-8 sm:ps-10">
        <span className="absolute -inset-s-1.5 top-8 size-3.5 rounded-full bg-g-yellow ring-4 ring-background transition-colors duration-150 group-hover:bg-g-red" />
        <div className="pixel-box pixel-hover relative overflow-hidden p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <p className="font-mono text-xs tracking-wider text-muted-foreground">{period}</p>
            <span className="rounded-full bg-g-blue/15 px-2.5 py-0.5 font-mono text-[0.65rem] tracking-wider text-g-blue uppercase">
              {badge}
            </span>
          </div>
          <div className="mt-3 flex items-start gap-4">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logo}
                alt=""
                className="size-12 shrink-0 rounded-xl bg-white object-contain p-1.5"
              />
            ) : null}
            <div>
              <h3 className="font-display text-xl sm:text-2xl">
                {title}
              </h3>
              <p className="mt-2 text-base text-primary">
                {subtitle}
                {meta ? <span className="text-muted-foreground"> · {meta}</span> : null}
              </p>
            </div>
          </div>
          {description && (
            <p className="mt-4 leading-relaxed whitespace-pre-line text-foreground/75">
              {description}
            </p>
          )}
        </div>
      </div>
    </FadeIn>
  );
}
