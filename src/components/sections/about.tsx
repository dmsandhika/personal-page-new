"use client";

import type { Profile } from "@/lib/types";
import { FadeIn } from "@/components/motion/fade-in";
import { RevealText } from "@/components/motion/reveal-text";
import { CountUp } from "@/components/motion/count-up";
import { SectionHeading } from "@/components/section-heading";
import { useLocale } from "@/lib/i18n/locale-context";
import { pickByLocale } from "@/lib/i18n/dictionaries";

export function About({
  profile,
  stats,
}: {
  profile: Profile;
  stats: { projects: number; experience: number; education: number };
}) {
  const { locale, t } = useLocale();
  const bio = pickByLocale(locale, {
    id: profile.bio,
    en: profile.bio_en,
    ar: profile.bio_ar,
    jv: profile.bio_jv,
  });

  const items = [
    { n: stats.projects, label: t("stats.projects") },
    { n: stats.experience, label: t("stats.experience") },
    { n: stats.education, label: t("stats.education") },
  ].filter((s) => s.n > 0);

  return (
    <section id="about" className="mx-auto max-w-5xl px-6 py-24 sm:px-10">
      <SectionHeading number="01">{t("section.about")}</SectionHeading>

      <RevealText
        text={bio}
        className="text-xl leading-[1.6] sm:text-2xl sm:leading-[1.6]"
      />

      {items.length > 0 && (
        <FadeIn>
          <div className="mt-10 grid grid-cols-3 gap-3 sm:gap-5">
            {items.map((s, i) => (
              <div key={s.label} className={`pixel-box pixel-hover px-2 py-5 text-center sm:py-6 ${["bg-g-blue/15 text-g-blue","bg-g-red/15 text-g-red","bg-g-green/15 text-g-green"][i % 3]}`}>
                <p className="font-display text-3xl tabular-nums sm:text-5xl">
                  <CountUp to={s.n} />
                  <span>+</span>
                </p>
                <p className="mt-2 font-mono text-[0.65rem] tracking-widest text-muted-foreground uppercase">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </FadeIn>
      )}
    </section>
  );
}
