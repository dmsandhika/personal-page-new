import { supabasePublic } from "@/lib/supabase/public";
import { PageHeader } from "@/components/admin/page-header";
import { ProfileForm } from "./profile-form";

export default async function AdminProfilePage() {
  const { data: profile } = await supabasePublic
    .from("profile")
    .select("*")
    .limit(1)
    .single();

  if (!profile) {
    return <p>Profile belum ada. Jalankan supabase/schema.sql terlebih dahulu.</p>;
  }

  return (
    <div>
      <PageHeader title="Profile" description="Nama, judul, bio, dan foto yang tampil di hero dan bagian tentang." />
      <ProfileForm profile={profile} />
    </div>
  );
}
