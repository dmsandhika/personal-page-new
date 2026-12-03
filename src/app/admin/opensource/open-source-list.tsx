"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { deleteOpenSource, reorderOpenSource } from "./actions";
import { OpenSourceFormDialog } from "./open-source-form-dialog";
import type { OpenSource } from "@/lib/types";
import { AdminRow, DeleteButton, EditButton, EmptyState, MetaChip } from "@/components/admin/list-parts";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Button } from "@/components/ui/button";

function registries(item: OpenSource) {
  return [
    item.npm_package && "npm",
    item.composer_package && "composer",
    item.docker_image && "docker",
  ].filter(Boolean) as string[];
}

function SortableRow({
  item,
  isPending,
  onDelete,
}: {
  item: OpenSource;
  isPending: boolean;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  return (
    <AdminRow
      rowRef={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? "relative z-10 shadow-xl ring-primary/40" : undefined}
      handle={{ ...attributes, ...listeners }}
      leading={undefined}
      actions={
        <>
          <OpenSourceFormDialog
            item={item}
            trigger={<EditButton />}
          />
          <DeleteButton disabled={isPending} onClick={() => onDelete(item.id)} />
        </>
      }
    >
      <p className="flex items-center gap-2 truncate font-medium">
        {item.name}
        {item.featured && <MetaChip tone="yellow">Unggulan</MetaChip>}
      </p>
      <p className="truncate text-sm text-muted-foreground">{item.repo ?? "Tanpa repo"}</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        <MetaChip tone={item.status === "ready" ? "green" : "yellow"}>
          {item.status === "ready" ? "Siap pakai" : "On progress"}
        </MetaChip>
        <MetaChip>{item.kind}</MetaChip>
        {registries(item).map((r) => (
          <MetaChip key={r} tone="blue">{r}</MetaChip>
        ))}
      </div>
    </AdminRow>
  );
}

export function OpenSourceList({ items: initialItems }: { items: OpenSource[] }) {
  const [items, setItems] = useState(initialItems);
  const [prevInitialItems, setPrevInitialItems] = useState(initialItems);
  const [toDelete, setToDelete] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  if (initialItems !== prevInitialItems) {
    setPrevInitialItems(initialItems);
    setItems(initialItems);
  }

  function confirmDelete() {
    const id = toDelete;
    if (!id) return;
    startTransition(async () => {
      const result = await deleteOpenSource(id);
      if (result?.error) toast.error(result.error);
      else toast.success("Repo dihapus");
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((item) => item.id === active.id);
    const newIndex = items.findIndex((item) => item.id === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex);
    setItems(reordered);

    startTransition(async () => {
      const result = await reorderOpenSource(reordered.map((item) => item.id));
      if (result?.error) {
        toast.error(result.error);
        setItems(initialItems);
      } else {
        toast.success("Urutan disimpan");
      }
    });
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Belum ada repo"
        description="Tambahkan repo open source pertamamu."
        action={<OpenSourceFormDialog trigger={<Button>Tambah Repo</Button>} />}
      />
    );
  }

  return (
    <>
      <p className="mb-3 text-xs text-muted-foreground">Seret ikon titik untuk mengubah urutan tampil di situs.</p>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
          <ul className="space-y-3">
            {items.map((item) => (
              <SortableRow key={item.id} item={item} isPending={isPending} onDelete={setToDelete} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Hapus repo ini dari daftar?"
        description="Tindakan ini tidak bisa dibatalkan."
        pending={isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
