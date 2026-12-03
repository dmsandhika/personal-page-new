import { supabasePublic } from "@/lib/supabase/public";
import { ProjectFormDialog } from "./project-form-dialog";
import { ProjectList } from "./project-list";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";

export default async function AdminProjectsPage() {
  const { data: items } = await supabasePublic
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Project portofolio yang tampil sebagai kartu bertumpuk."
        count={items?.length ?? 0}
        action={<ProjectFormDialog trigger={<Button>Tambah Project</Button>} />}
      />
      <ProjectList items={items ?? []} />
    </div>
  );
}
