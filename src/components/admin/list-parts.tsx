"use client";

import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Kartu baris untuk daftar admin. `handle` diisi props drag bila bisa diurutkan.
export function AdminRow({
  handle,
  leading,
  children,
  actions,
  className,
  rowRef,
  style,
}: {
  handle?: Record<string, unknown>;
  leading?: React.ReactNode;
  children: React.ReactNode;
  actions: React.ReactNode;
  className?: string;
  rowRef?: (node: HTMLElement | null) => void;
  style?: React.CSSProperties;
}) {
  return (
    <li
      ref={rowRef}
      style={style}
      className={cn(
        "group flex items-center gap-3 rounded-2xl bg-card p-3 shadow-sm ring-1 ring-foreground/8 transition-shadow hover:shadow-md sm:gap-4 sm:p-4",
        className
      )}
    >
      {handle && (
        <button
          type="button"
          aria-label="Seret untuk mengurutkan"
          title="Seret untuk mengurutkan"
          className="flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground/60 hover:bg-muted hover:text-foreground active:cursor-grabbing"
          {...handle}
        >
          <GripVertical className="size-4" />
        </button>
      )}
      {leading}
      <div className="min-w-0 flex-1">{children}</div>
      <div className="flex shrink-0 items-center gap-1">{actions}</div>
    </li>
  );
}

// Dipakai sebagai `trigger` DialogTrigger: props (onClick, ref, aria-*) dari
// trigger HARUS diteruskan ke Button, kalau tidak dialog tidak terbuka.
export function EditButton(props: React.ComponentProps<typeof Button>) {
  return (
    <Button variant="ghost" size="icon" aria-label="Edit" title="Edit" {...props}>
      <Pencil className="size-4" />
    </Button>
  );
}

export function DeleteButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Hapus"
      title="Hapus"
      disabled={disabled}
      onClick={onClick}
      className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
    >
      <Trash2 className="size-4" />
    </Button>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-border px-6 py-14 text-center">
      <div className="flex gap-1.5" aria-hidden>
        <span className="size-3 rounded-full bg-g-blue" />
        <span className="size-3 rounded-full bg-g-red" />
        <span className="size-3 rounded-full bg-g-yellow" />
        <span className="size-3 rounded-full bg-g-green" />
      </div>
      <p className="font-display text-xl">{title}</p>
      <p className="max-w-xs text-sm text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}

export function MetaChip({ children, tone }: { children: React.ReactNode; tone?: "blue" | "green" | "yellow" | "red" }) {
  const tones = {
    blue: "bg-g-blue/15 text-g-blue",
    green: "bg-g-green/15 text-g-green",
    yellow: "bg-g-yellow/25 text-[#8a5a00] dark:text-g-yellow",
    red: "bg-g-red/15 text-g-red",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        tone ? tones[tone] : "bg-muted text-muted-foreground"
      )}
    >
      {children}
    </span>
  );
}
