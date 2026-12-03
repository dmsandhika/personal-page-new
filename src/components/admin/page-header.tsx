// Judul halaman admin: judul, deskripsi singkat, jumlah data, dan aksi utama.
export function PageHeader({
  title,
  description,
  count,
  action,
}: {
  title: string;
  description?: string;
  count?: number;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0 space-y-1">
        <div className="flex items-center gap-2.5">
          <h1 className="font-display text-2xl sm:text-3xl">{title}</h1>
          {typeof count === "number" && (
            <span className="rounded-full bg-primary/12 px-2.5 py-0.5 text-xs font-medium text-primary tabular-nums">
              {count}
            </span>
          )}
        </div>
        {description && <p className="max-w-xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
