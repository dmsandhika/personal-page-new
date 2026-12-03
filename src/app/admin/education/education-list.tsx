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
import { deleteEducation, reorderEducation } from "./actions";
import { EducationFormDialog } from "./education-form-dialog";
import type { Education } from "@/lib/types";
import { AdminRow, DeleteButton, EditButton, EmptyState, MetaChip } from "@/components/admin/list-parts";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Button } from "@/components/ui/button";

function formatMonthYear(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    month: "short",
    year: "numeric",
  });
}

function SortableRow({
  item,
  isPending,
  onDelete,
}: {
  item: Education;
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
      leading={item.institution_logo_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.institution_logo_url} alt="" className="size-11 shrink-0 rounded-xl bg-white object-contain p-1 ring-1 ring-foreground/10" />
      ) : undefined}
      actions={
        <>
          <EducationFormDialog
            education={item}
            trigger={<EditButton />}
          />
          <DeleteButton disabled={isPending} onClick={() => onDelete(item.id)} />
        </>
      }
    >
      <p className="truncate font-medium">{item.institution}</p>
      <p className="truncate text-sm text-muted-foreground">
        {item.degree} · {item.field_of_study}
      </p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        <MetaChip tone="blue">
          {formatMonthYear(item.start_date)} – {item.end_date ? formatMonthYear(item.end_date) : "Sekarang"}
        </MetaChip>
        {item.gpa && <MetaChip>IPK {item.gpa}</MetaChip>}
      </div>
    </AdminRow>
  );
}

export function EducationList({ items: initialItems }: { items: Education[] }) {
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
      const result = await deleteEducation(id);
      if (result?.error) toast.error(result.error);
      else toast.success("Pendidikan dihapus");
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
      const result = await reorderEducation(reordered.map((item) => item.id));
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
        title="Belum ada pendidikan"
        description="Tambahkan riwayat pendidikan pertamamu."
        action={<EducationFormDialog trigger={<Button>Tambah Pendidikan</Button>} />}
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
        title="Hapus data pendidikan ini?"
        description="Tindakan ini tidak bisa dibatalkan."
        pending={isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
