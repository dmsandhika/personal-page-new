"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Briefcase,
  LayoutDashboard,
  LogOut,
  Rocket,
  UserRound,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/profile", label: "Profile", icon: UserRound },
  { href: "/admin/education", label: "Pendidikan", icon: GraduationCap },
  { href: "/admin/experience", label: "Pengalaman", icon: Briefcase },
  { href: "/admin/projects", label: "Projects", icon: FolderGit2 },
  { href: "/admin/opensource", label: "Open Source", icon: Rocket },
] as const;

function isActive(pathname: string, href: string, exact?: boolean) {
  return exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

// Kerangka admin: sidebar di desktop, bar atas + tab geser di mobile.
export function AdminShell({
  children,
  logout,
}: {
  children: React.ReactNode;
  logout: () => void | Promise<void>;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-muted/40 lg:grid lg:grid-cols-[15rem_1fr]">
      {/* Sidebar (desktop) */}
      <aside className="hidden border-e bg-background lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="px-5 pt-6 pb-4">
          <p className="font-display text-xl">Admin</p>
          <p className="text-xs text-muted-foreground">Kelola isi halaman</p>
          <div className="google-strip mt-4 h-1 rounded-full" />
        </div>
        <nav className="flex-1 space-y-1 px-3 py-2">
          {ADMIN_NAV.map(({ href, label, icon: Icon, ...rest }) => {
            const active = isActive(pathname, href, "exact" in rest ? rest.exact : false);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/12 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-1 border-t p-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ExternalLink className="size-4" />
            Lihat situs
          </Link>
          <div className="flex items-center justify-between px-1">
            <form action={logout}>
              <Button type="submit" variant="ghost" size="sm" className="text-muted-foreground">
                <LogOut className="size-4" />
                Logout
              </Button>
            </form>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        {/* Bar atas (mobile) */}
        <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between px-4 py-2.5">
            <p className="font-display text-lg">Admin</p>
            <div className="flex items-center gap-1">
              <Link
                href="/"
                target="_blank"
                aria-label="Lihat situs"
                className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
              >
                <ExternalLink className="size-4" />
              </Link>
              <ThemeToggle />
              <form action={logout}>
                <Button type="submit" variant="ghost" size="icon" aria-label="Logout">
                  <LogOut className="size-4" />
                </Button>
              </form>
            </div>
          </div>
          <nav className="flex gap-1.5 overflow-x-auto px-4 pb-2.5 [scrollbar-width:none]">
            {ADMIN_NAV.map(({ href, label, icon: Icon, ...rest }) => {
              const active = isActive(pathname, href, "exact" in rest ? rest.exact : false);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="size-3.5" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">{children}</main>
      </div>
    </div>
  );
}
