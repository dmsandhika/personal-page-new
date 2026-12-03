"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import type { Profile } from "@/lib/types";
import { useLocale } from "@/lib/i18n/locale-context";
import { pickByLocale } from "@/lib/i18n/dictionaries";
import { Magnetic } from "@/components/fx/magnetic";

const ease = [0.22, 1, 0.36, 1] as const;

// Nama dipecah per kata; tiap huruf naik dari balik mask dengan stagger.
function SplitName({ text }: { text: string }) {
  let n = 0;
  return (
    <>
      {text.split(" ").map((word, wi) => (
        <span key={wi} className="inline-block overflow-hidden pb-[0.08em] align-bottom whitespace-nowrap">
          {Array.from(word).map((ch, ci) => (
            <motion.span
              key={ci}
              className="inline-block"
              initial={{ y: "115%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.7, delay: 1.9 + n++ * 0.04, ease }}
            >
              {ch}
            </motion.span>
          ))}
          {" "}
        </span>
      ))}
    </>
  );
}

export function Hero({ profile }: { profile: Profile }) {
  const { locale, t } = useLocale();
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const textY = useTransform(scrollY, [0, 600], [0, 120]);
  const imgY = useTransform(scrollY, [0, 600], [0, -60]);
  const fade = useTransform(scrollY, [0, 500], [1, 0]);

  const title = pickByLocale(locale, {
    id: profile.title,
    en: profile.title_en,
    ar: profile.title_ar,
    jv: profile.title_jv,
  });
  const avatarByLocale: Record<string, string | null> = {
    id: profile.avatar_url,
    en: profile.avatar_url_en,
    ar: profile.avatar_url_ar,
    jv: profile.avatar_url_jv,
  };
  const avatarUrl = avatarByLocale[locale] || profile.avatar_url;

  // Delay disesuaikan dengan durasi splash screen (~1.8 dtk).
  const d = 1.8;

  return (
    <section className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 py-24 sm:px-10 sm:py-28">
      <div className="relative z-10 grid items-center gap-10 sm:gap-14 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
        <motion.div style={{ y: textY, opacity: fade }}>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: d, ease }}
            className="mb-7 inline-flex items-center gap-2.5 rounded-full bg-g-yellow/25 py-1.5 ps-3 pe-4 font-mono text-xs tracking-wider text-foreground"
          >
            <span className="inline-flex size-2.5 rounded-full bg-g-red" />
            {profile.location ? `${t("hero.basedIn")} ${profile.location}` : t("hero.available")}
          </motion.div>

          <h1
            aria-label={profile.name}
            className="font-display text-[clamp(2.5rem,7vw,5.5rem)] leading-[1.05]"
          >
            <span aria-hidden>
              <SplitName text={profile.name} />
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: d + 0.7, ease }}
            className="mt-8 flex items-center gap-3 text-lg sm:text-2xl"
          >
            <span className="font-mono text-g-red">{">"}</span>
            <span>{title}</span>
            <span className="inline-block h-6 w-2.5 rounded-sm bg-g-green" aria-hidden />
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: d + 1, ease }}
            className="mt-12"
          >
            <Magnetic>
              <a
                href="#about"
                aria-label={t("hero.scrollAria")}
                className="pixel-box-sm pixel-hover group inline-flex items-center gap-3 rounded-full bg-card py-2 ps-2 pe-5 font-mono text-xs tracking-wider"
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-g-green text-white">
                  <ArrowDown className="size-3.5 animate-bounce" />
                </span>
                {t("hero.scrollAria")}
              </a>
            </Magnetic>
          </motion.div>
        </motion.div>

        {avatarUrl && (
          <div ref={cardRef} className="mx-auto w-full max-w-xs lg:mx-0 lg:justify-self-end">
          <motion.div
            style={{ y: imgY }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: d + 0.2, ease }}
          >
            <div className="pixel-box relative rounded-3xl bg-g-blue/15 p-3">
              <div className="relative overflow-hidden">
                <motion.img
                  key={avatarUrl}
                  src={avatarUrl}
                  alt={profile.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="aspect-4/5 w-full rounded-2xl object-cover"
                />
              </div>
              <div className="mt-3 flex items-center justify-between px-1 pb-1 font-mono text-xs tracking-wider text-foreground/70">
                <span className="truncate">{profile.name}</span>
                <span className="flex gap-1" aria-hidden>
                  <span className="size-2.5 rounded-full bg-g-red" />
                  <span className="size-2.5 rounded-full bg-g-yellow" />
                  <span className="size-2.5 rounded-full bg-g-green" />
                </span>
              </div>
            </div>
          </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}
