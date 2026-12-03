"use client";

// Marquee logo tech stack berjalan terus. Logo dari Devicon (SVG resmi,
// ringan). Logo yang aslinya hitam (Next.js, Three.js) di-invert saat tema
// gelap supaya tetap terbaca.
const TECH: { name: string; icon: string; invertOnDark?: boolean }[] = [
  { name: "TypeScript", icon: "typescript/typescript-original" },
  { name: "JavaScript", icon: "javascript/javascript-original" },
  { name: "React", icon: "react/react-original" },
  { name: "Next.js", icon: "nextjs/nextjs-original", invertOnDark: true },
  { name: "Tailwind", icon: "tailwindcss/tailwindcss-original" },
  { name: "Node.js", icon: "nodejs/nodejs-original" },
  { name: "PHP", icon: "php/php-original" },
  { name: "Laravel", icon: "laravel/laravel-original" },
  { name: "CodeIgniter", icon: "codeigniter/codeigniter-plain" },
  { name: "Composer", icon: "composer/composer-original", invertOnDark: true },
  { name: "Supabase", icon: "supabase/supabase-original" },
  { name: "PostgreSQL", icon: "postgresql/postgresql-original" },
  { name: "MySQL", icon: "mysql/mysql-original" },
  { name: "HTML5", icon: "html5/html5-original" },
  { name: "CSS3", icon: "css3/css3-original" },
  { name: "Git", icon: "git/git-original" },
  { name: "Figma", icon: "figma/figma-original" },
];

const CDN = "https://cdn.jsdelivr.net/gh/devicons/devicon/icons";

function Chip({ name, icon, invertOnDark }: (typeof TECH)[number]) {
  return (
    <div className="flex shrink-0 items-center gap-2.5 rounded-full bg-card px-4 py-2 shadow-sm ring-1 ring-border">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${CDN}/${icon}.svg`}
        alt={name}
        width={22}
        height={22}
        loading="lazy"
        className={`size-5.5 ${invertOnDark ? "dark:brightness-0 dark:invert" : ""}`}
      />
      <span className="text-sm font-medium whitespace-nowrap">{name}</span>
    </div>
  );
}

export function TechMarquee() {
  return (
    <section aria-label="Tech stack" className="mx-auto max-w-6xl px-6 py-10 sm:px-10">
      <p className="mb-6 font-mono text-xs tracking-[0.3em] uppercase">
        <span className="text-g-red">●</span> stack
      </p>
      <div className="group/marquee relative flex overflow-hidden py-5">
                <div className="flex min-w-full shrink-0 items-center gap-3 pr-3 animate-marquee">
          {TECH.map((t) => (
            <Chip key={t.name} {...t} />
          ))}
        </div>
        <div
          className="flex min-w-full shrink-0 items-center gap-3 pr-3 animate-marquee"
          aria-hidden
        >
          {TECH.map((t) => (
            <Chip key={`${t.name}-dup`} {...t} />
          ))}
        </div>
      </div>
    </section>
  );
}
