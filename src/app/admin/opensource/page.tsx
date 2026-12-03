import { supabasePublic } from "@/lib/supabase/public";
import { OpenSourceFormDialog } from "./open-source-form-dialog";
import { OpenSourceList } from "./open-source-list";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";

export default async function AdminOpenSourcePage() {
  const { data: items } = await supabasePublic
    .from("open_source")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div>
      <PageHeader
        title="Open Source"
        description="Stars, forks, versi, dan unduhan diambil otomatis dari GitHub, npm, Packagist, dan Docker Hub (cache 1 jam). Cukup isi nama repo/paketnya."
        count={items?.length ?? 0}
        action={<OpenSourceFormDialog trigger={<Button>Tambah Repo</Button>} />}
      />
      <OpenSourceList items={items ?? []} />
    </div>
  );
}
