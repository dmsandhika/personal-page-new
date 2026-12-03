"use client";

import Link from "next/link";
import { FlaskConical } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";

export function PageControls() {
  return (
    <div className="pixel-box-sm fixed top-5 right-4 z-50 flex items-center gap-1.5 rounded-full bg-card/90 p-1 backdrop-blur">
      <Link
        href="/lab"
        className="flex items-center gap-1.5 rounded-full bg-g-green/15 px-3 py-1.5 font-mono text-xs text-g-green transition-colors hover:bg-g-green/25"
        title="Dimas Lab — Playground & Experiments"
      >
        <FlaskConical className="size-3.5" />
        <span className="font-bold tracking-wider">LAB</span>
      </Link>
      <LocaleSwitcher />
      <ThemeToggle />
    </div>
  );
}
