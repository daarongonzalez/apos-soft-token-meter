"use client";

import { type ColumnMapping } from "./ColumnMapper";
import { METER_FIELD_LABELS } from "@/lib/csv-column-aliases";

interface Props {
  headers: string[];
  rows: Record<string, string>[];
  mapping: ColumnMapping;
  totalRows: number;
  onConfirm: () => void;
  onBack: () => void;
}

export function ImportPreview({ headers, rows, mapping, totalRows, onConfirm, onBack }: Props) {
  const mappedHeaders = headers.filter((h) => mapping[h] !== "skip");
  const sampleRows = rows.slice(0, 5);

  // Detect providers and date range from data
  const providerCol = headers.find((h) => mapping[h] === "provider");
  const dateCol = headers.find((h) => mapping[h] === "created_at");

  const providers = providerCol
    ? [...new Set(rows.map((r) => r[providerCol]).filter(Boolean))]
    : [];

  let dateRange = "Unknown";
  if (dateCol) {
    const dates = rows
      .map((r) => r[dateCol])
      .filter(Boolean)
      .map((d) => new Date(d).getTime())
      .filter((t) => !isNaN(t));
    if (dates.length > 0) {
      const min = new Date(Math.min(...dates));
      const max = new Date(Math.max(...dates));
      dateRange = `${min.toLocaleDateString()} – ${max.toLocaleDateString()}`;
    }
  }

  // In-file duplicate detection on external_request_id
  const requestIdCol = headers.find((h) => mapping[h] === "external_request_id");
  let dupCount = 0;
  if (requestIdCol) {
    const seen = new Set<string>();
    for (const row of rows) {
      const id = row[requestIdCol];
      if (id) {
        if (seen.has(id)) dupCount++;
        else seen.add(id);
      }
    }
  }

  const importableRows = totalRows - dupCount;

  return (
    <div className="space-y-4">
      <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--neutral-lightest)] px-4 py-3 text-sm space-y-1">
        {providers.length > 0 && (
          <p className="text-[var(--fg-muted)]">
            <span className="font-medium text-[var(--fg)]">Providers detected:</span>{" "}
            {providers.join(", ")}
          </p>
        )}
        <p className="text-[var(--fg-muted)]">
          <span className="font-medium text-[var(--fg)]">Date range:</span> {dateRange}
        </p>
        {dupCount > 0 && (
          <p className="text-[var(--fg-muted)]">
            <span className="font-medium text-amber-700">{dupCount.toLocaleString()} duplicate rows</span>{" "}
            detected in file and will be skipped
          </p>
        )}
      </div>

      <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)]">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--neutral-lightest)] text-[var(--fg-subtle)]">
              {mappedHeaders.map((h) => (
                <th key={h} className="px-3 py-2 text-left font-medium">
                  <span className="font-mono">{h}</span>
                  <span className="ml-1 text-[var(--fg-subtle)]">
                    → {METER_FIELD_LABELS[mapping[h]]}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sampleRows.map((row, i) => (
              <tr key={i} className="border-b border-[var(--border-subtle)] last:border-0">
                {mappedHeaders.map((h) => (
                  <td key={h} className="px-3 py-2 text-[var(--fg)] truncate max-w-[160px]">
                    {row[h] ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {totalRows > 5 && (
        <p className="text-xs text-[var(--fg-subtle)]">Showing 5 of {totalRows.toLocaleString()} rows</p>
      )}

      <div className="flex items-center justify-between pt-2">
        <button
          onClick={onBack}
          className="text-sm text-[var(--fg-muted)] underline-offset-2 hover:underline"
        >
          Back
        </button>
        <button
          onClick={onConfirm}
          className="rounded-[var(--radius-md)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Confirm import ({importableRows.toLocaleString()} rows)
        </button>
      </div>
    </div>
  );
}
