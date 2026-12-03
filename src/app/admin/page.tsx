import Link from "next/link";
import { ArrowUpRight, Briefcase, FolderGit2, GraduationCap, Rocket, UserRound } from "lucide-react";
import { supabasePublic } from "@/lib/supabase/public";
import { PageHeader } from "@/components/admin/page-header";
import { cn } from "@/lib/utils";

export const revalidate = 0;

async function count(table: string) {
  const { count } = await supabasePublic.from(table).select("*", { count: "exact", head: true });
  return count ?? 0;
}

export default async function AdminDashboardPage() {
  const [education, experience, projects, openSource, { data: profile }] = await Promise.all([
    count("education"),
    count("experience"),
    count("projects"),
    count("open_source"),
    supabasePublic.from("profile").select("name,title").limit(1).single(),
  ]);

  const cards = [
    { href: "/admin/projects", label: "Projects", n: projects, icon: FolderGit2, tone: "bg-g-blue/12 text-g-blue" },
    { href: "/admin/experience", label: "Pengalaman", n: experience, icon: Briefcase, tone: "bg-g-red/12 text-g-red" },
    { href: "/admin/education", label: "Pendidikan", n: education, icon: GraduationCap, tone: "bg-g-yellow/25 text-[#8a5a00] dark:text-g-yellow" },
    { href: "/admin/opensource", label: "Open Source", n: openSource, icon: Rocket, tone: "bg-g-green/15 text-g-green" },
  ];

  return (
    <div>
      <PageHeader
        title={profile?.name ? `Halo, ${profile.name.split(" ")[0]}` : "Dashboard"}
        description="Ringkasan isi situsmu. Pilih bagian yang mau diubah."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map(({ href, label, n, icon: Icon, tone }) => (
          <Link
            key={href}
            href={href}
            className="pixel-box pixel-hover group flex items-center gap-4 p-5"
          >
            <span className={cn("flex size-12 items-center justify-center rounded-2xl", tone)}>
              <Icon className="size-5" />
            </span>
            <div className="flex-1">
              <p className="font-display text-3xl leading-none tabular-nums">{n}</p>
              <p className="mt-1 text-sm text-muted-foreground">{label}</p>
            </div>
            <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>

      <Link
        href="/admin/profile"
        className="pixel-box-sm pixel-hover mt-4 flex items-center gap-4 bg-card p-5"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-foreground">
          <UserRound className="size-5" />
        </span>
        <div className="flex-1">
          <p className="font-medium">Edit profile</p>
          <p className="text-sm text-muted-foreground">
            {profile?.title ?? "Nama, judul, bio, dan foto di bagian hero & about"}
          </p>
        </div>
        <ArrowUpRight className="size-4 text-muted-foreground" />
      </Link>
    </div>
  );
}
