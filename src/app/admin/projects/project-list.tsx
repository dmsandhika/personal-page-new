"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteProject } from "./actions";
import { ProjectFormDialog } from "./project-form-dialog";
import type { Project } from "@/lib/types";
import { AdminRow, DeleteButton, EditButton, EmptyState, MetaChip } from "@/components/admin/list-parts";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Button } from "@/components/ui/button";

export function ProjectList({ items }: { items: Project[] }) {
  const [isPending, startTransition] = useTransition();
  const [toDelete, setToDelete] = useState<string | null>(null);

  function confirmDelete() {
    const id = toDelete;
    if (!id) return;
    startTransition(async () => {
      const result = await deleteProject(id);
      if (result?.error) toast.error(result.error);
      else toast.success("Project dihapus");
    });
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Belum ada project"
        description="Tambahkan project pertamamu untuk ditampilkan di portofolio."
        action={<ProjectFormDialog trigger={<Button>Tambah Project</Button>} />}
      />
    );
  }

  return (
    <>
      <ul className="space-y-3">
        {items.map((item) => {
          const cover = item.image_urls?.[0] ?? item.image_url;
          return (
            <AdminRow
              key={item.id}
              leading={
                cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cover} alt="" className="h-12 w-[4.5rem] shrink-0 rounded-xl object-cover ring-1 ring-foreground/10" />
                ) : (
                  <div className="flex h-12 w-[4.5rem] shrink-0 items-center justify-center rounded-xl bg-muted font-mono text-sm text-muted-foreground">
                    {"{ }"}
                  </div>
                )
              }
              actions={
                <>
                  <ProjectFormDialog project={item} trigger={<EditButton />} />
                  <DeleteButton disabled={isPending} onClick={() => setToDelete(item.id)} />
                </>
              }
            >
              <p className="flex items-center gap-2 truncate font-medium">
                {item.title}
                {item.featured && <MetaChip tone="yellow">Featured</MetaChip>}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <MetaChip key={tag} tone="blue">
                    {tag}
                  </MetaChip>
                ))}
              </div>
            </AdminRow>
          );
        })}
      </ul>
      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Hapus project ini?"
        description="Tindakan ini tidak bisa dibatalkan."
        pending={isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
