"use client";

import { useState } from "react";
import {
  type MeterField,
  METER_FIELD_LABELS,
  ALL_METER_FIELDS,
  inferField,
} from "@/lib/csv-column-aliases";

export type ColumnMapping = Record<string, MeterField>;

interface Props {
  headers: string[];
  onConfirm: (mapping: ColumnMapping) => void;
}

export function ColumnMapper({ headers, onConfirm }: Props) {
  const [mapping, setMapping] = useState<ColumnMapping>(() =>
    Object.fromEntries(headers.map((h) => [h, inferField(h)]))
  );

  const requiredFields: MeterField[] = ["model", "tokens_in", "tokens_out"];
  const mappedFields = new Set(Object.values(mapping).filter((f): f is Exclude<MeterField, "skip"> => f !== "skip"));
  const hasRequired = requiredFields.some((f) => mappedFields.has(f as Exclude<MeterField, "skip">));

  function setField(header: string, field: MeterField) {
    setMapping((prev) => ({ ...prev, [header]: field }));
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-[var(--fg-muted)]">
        Review how each CSV column maps to a usage event field. Adjust any that look wrong.
      </p>
      <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--neutral-lightest)] text-[var(--fg-subtle)]">
              <th className="px-4 py-2 text-left font-medium">CSV column</th>
              <th className="px-4 py-2 text-left font-medium">Maps to</th>
              <th className="px-4 py-2 text-left font-medium">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {headers.map((header) => {
              const inferred = inferField(header);
              const current = mapping[header];
              const confidence =
                inferred === "skip" ? "none" : inferred === current ? "high" : "manual";
              return (
                <tr
                  key={header}
                  className={[
                    "border-b border-[var(--border-subtle)] last:border-0",
                    confidence === "none" ? "bg-[var(--neutral-lightest)]/50" : "",
                  ].join(" ")}
                >
                  <td className="px-4 py-2 font-mono text-xs text-[var(--fg)]">{header}</td>
                  <td className="px-4 py-2">
                    <select
                      value={current}
                      onChange={(e) => setField(header, e.target.value as MeterField)}
                      className="rounded border border-[var(--border)] bg-white px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                    >
                      {ALL_METER_FIELDS.map((f) => (
                        <option key={f} value={f}>
                          {METER_FIELD_LABELS[f]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-2">
                    <ConfidenceBadge confidence={confidence} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!hasRequired && (
        <p className="text-xs text-amber-600">
          Map at least one of: Model, Input tokens, or Output tokens to continue.
        </p>
      )}

      <div className="flex justify-end">
        <button
          disabled={!hasRequired}
          onClick={() => onConfirm(mapping)}
          className="rounded-[var(--radius-md)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:opacity-40 hover:opacity-90"
        >
          Continue to preview
        </button>
      </div>
    </div>
  );
}

function ConfidenceBadge({ confidence }: { confidence: "high" | "none" | "manual" }) {
  if (confidence === "high")
    return (
      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
        Auto-matched
      </span>
    );
  if (confidence === "manual")
    return (
      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
        Edited
      </span>
    );
  return (
    <span className="rounded-full bg-[var(--neutral-lightest)] px-2 py-0.5 text-xs font-medium text-[var(--fg-subtle)]">
      Skipped
    </span>
  );
}
