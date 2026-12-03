import { supabasePublic } from "@/lib/supabase/public";
import { EducationFormDialog } from "./education-form-dialog";
import { EducationList } from "./education-list";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";

export default async function AdminEducationPage() {
  const { data: items } = await supabasePublic
    .from("education")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div>
      <PageHeader
        title="Pendidikan"
        description="Riwayat pendidikan yang tampil di situs."
        count={items?.length ?? 0}
        action={<EducationFormDialog trigger={<Button>Tambah Pendidikan</Button>} />}
      />
      <EducationList items={items ?? []} />
    </div>
  );
}
