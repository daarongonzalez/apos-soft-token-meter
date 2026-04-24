"use client";

interface Props {
  imported: number;
  total: number;
  error?: string;
}

export function ImportProgress({ imported, total, error }: Props) {
  const pct = total > 0 ? Math.round((imported / total) * 100) : 0;

  return (
    <div className="space-y-4 py-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--fg-muted)]">
            {error ? "Import stopped" : imported < total ? "Importing rows…" : "Finishing up…"}
          </span>
          <span className="font-mono text-xs">
            {imported.toLocaleString()} / {total.toLocaleString()}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[var(--neutral-light)]">
          <div
            className={[
              "h-full rounded-full transition-all duration-300",
              error ? "bg-red-400" : "bg-[var(--accent)]",
            ].join(" ")}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      {error && (
        <p className="rounded-[var(--radius-md)] border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
