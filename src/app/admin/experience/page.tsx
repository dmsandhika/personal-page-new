import { supabasePublic } from "@/lib/supabase/public";
import { ExperienceFormDialog } from "./experience-form-dialog";
import { ExperienceList } from "./experience-list";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";

export default async function AdminExperiencePage() {
  const { data: items } = await supabasePublic
    .from("experience")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div>
      <PageHeader
        title="Pengalaman"
        description="Pengalaman kerja dan organisasi."
        count={items?.length ?? 0}
        action={<ExperienceFormDialog trigger={<Button>Tambah Experience</Button>} />}
      />
      <ExperienceList items={items ?? []} />
    </div>
  );
}
