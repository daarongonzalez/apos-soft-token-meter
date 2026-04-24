"use client";

import { useState } from "react";
import { DropZone, type ParsedCsv } from "./DropZone";
import { ColumnMapper, type ColumnMapping } from "./ColumnMapper";
import { ImportPreview } from "./ImportPreview";
import { ImportProgress } from "./ImportProgress";
import { logCsvUpload } from "@/app/actions/log-csv-upload";

type Step = "upload" | "map" | "preview" | "progress" | "done";

const STEPS: Step[] = ["upload", "map", "preview", "progress", "done"];
const STEP_LABELS: Record<Step, string> = {
  upload: "Upload",
  map: "Map columns",
  preview: "Preview",
  progress: "Importing",
  done: "Done",
};

interface DoneResult {
  imported: number;
  skipped: number;
  totalCost: number;
  dateRange: string;
}

interface Props {
  projectId: string;
  onClose: () => void;
  /** Called when rows were successfully written so dashboards can refetch client-side data. */
  onImportComplete?: () => void;
  onDone: () => void;
}

export function CsvImportModal({ projectId, onClose, onImportComplete, onDone }: Props) {
  const [step, setStep] = useState<Step>("upload");
  const [parsed, setParsed] = useState<ParsedCsv | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState("");
  const [importedCount, setImportedCount] = useState(0);
  const [progressError, setProgressError] = useState<string | null>(null);
  const [doneResult, setDoneResult] = useState<DoneResult | null>(null);

  function handleParsed(result: ParsedCsv) {
    setParseError(null);
    setParsed(result);
    setStep("map");
  }

  function handleMappingConfirmed(m: ColumnMapping) {
    setMapping(m);
    setStep("preview");
  }

  async function handleImport() {
    if (!parsed || !mapping) return;
    setStep("progress");
    setImportedCount(0);
    setProgressError(null);

    const { rows, filename } = parsed;

    // Build event rows from mapping
    const BATCH_SIZE = 500;
    let totalImported = 0;
    let totalSkipped = 0;
    let totalCostAccum = 0;
    let stopError: string | null = null;
    let retried = false;

    // Find column names by their mapped field
    function colFor(field: string) {
      return Object.entries(mapping!).find(([, f]) => f === field)?.[0];
    }
    const modelCol = colFor("model");
    const tokensInCol = colFor("tokens_in");
    const tokensOutCol = colFor("tokens_out");
    const costCol = colFor("cost_usd");
    const dateCol = colFor("created_at");
    const requestIdCol = colFor("external_request_id");
    const runIdCol = colFor("run_id");
    const providerCol = colFor("provider");

    // Strip empty rows (all mapped fields empty)
    const mappedCols = Object.entries(mapping!)
      .filter(([, f]) => f !== "skip")
      .map(([h]) => h);
    const usableRows = rows.filter((r) => mappedCols.some((c) => r[c]?.trim()));

    const batches: typeof usableRows[] = [];
    for (let i = 0; i < usableRows.length; i += BATCH_SIZE) {
      batches.push(usableRows.slice(i, i + BATCH_SIZE));
    }

    const useApiKey = apiKey.trim().length > 0;
    const ingestUrl = useApiKey
      ? "/api/v1/usage-events"
      : `/api/v1/projects/${projectId}/usage-events`;
    const ingestHeaders: Record<string, string> = { "Content-Type": "application/json" };
    if (useApiKey) {
      ingestHeaders.Authorization = `Bearer ${apiKey.trim()}`;
    }

    for (const batch of batches) {
      if (stopError) break;

      const events = batch.map((row) => {
        const occurredAt = dateCol && row[dateCol]
          ? new Date(row[dateCol]).toISOString()
          : new Date().toISOString();
        let reportedCostUsd: number | undefined;
        if (costCol && row[costCol]?.trim()) {
          const v = parseFloat(row[costCol]);
          if (!isNaN(v) && v >= 0) reportedCostUsd = v;
        }
        return {
          occurredAt,
          provider: (providerCol && row[providerCol]?.trim()) || "unknown",
          model: (modelCol && row[modelCol]?.trim()) || "unknown",
          inputTokens: parseInt(tokensInCol ? row[tokensInCol] : "0", 10) || 0,
          outputTokens: parseInt(tokensOutCol ? row[tokensOutCol] : "0", 10) || 0,
          ...(reportedCostUsd !== undefined ? { reportedCostUsd } : {}),
          ...(requestIdCol && row[requestIdCol] ? { externalRequestId: row[requestIdCol] } : {}),
          ...(runIdCol && row[runIdCol] ? { runId: row[runIdCol] } : {}),
        };
      });

      let res: Response;
      try {
        res = await fetch(ingestUrl, {
          method: "POST",
          headers: ingestHeaders,
          body: JSON.stringify({ events }),
        });
      } catch {
        stopError = `Network error after ${totalImported.toLocaleString()} rows imported. Check your connection and try again.`;
        break;
      }

      if (res.status === 500 && !retried) {
        retried = true;
        await new Promise((r) => setTimeout(r, 2000));
        try {
          res = await fetch(ingestUrl, {
            method: "POST",
            headers: ingestHeaders,
            body: JSON.stringify({ events }),
          });
        } catch {
          stopError = `Server error after ${totalImported.toLocaleString()} rows imported.`;
          break;
        }
      }

      if (!res.ok && res.status !== 207) {
        const body = await res.json().catch(() => ({}));
        if (res.status === 401) {
          stopError = useApiKey
            ? "The project API key is invalid. Check your API keys and try again."
            : "Not signed in or session expired. Sign in and try again.";
        } else if (res.status === 400) {
          stopError = `Validation error: ${body.error ?? "Invalid data in batch"}`;
        } else {
          stopError = `Server error (${res.status}) after ${totalImported.toLocaleString()} rows imported.`;
        }
        break;
      }

      const data = await res.json();
      const batchOk = (data.results as Array<{ ok: boolean; duplicate?: boolean }>).filter(
        (r) => r.ok && !r.duplicate
      ).length;
      const batchSkipped = (data.results as Array<{ ok: boolean; duplicate?: boolean }>).filter(
        (r) => r.duplicate
      ).length;

      totalImported += batchOk;
      totalSkipped += batchSkipped;

      // Accumulate cost from cost column if present
      if (costCol) {
        for (const row of batch) {
          const c = parseFloat(row[costCol]);
          if (!isNaN(c)) totalCostAccum += c;
        }
      }

      setImportedCount(totalImported);
    }

    if (stopError) {
      setProgressError(stopError);
      return;
    }

    if (totalImported === 0 && totalSkipped === usableRows.length) {
      setProgressError("All rows in this file have already been imported.");
      return;
    }

    // Date range from data
    let dateRange = "";
    if (dateCol) {
      const dates = usableRows
        .map((r) => r[dateCol])
        .filter(Boolean)
        .map((d) => new Date(d).getTime())
        .filter((t) => !isNaN(t));
      if (dates.length) {
        const min = new Date(Math.min(...dates));
        const max = new Date(Math.max(...dates));
        dateRange = `${min.toLocaleDateString()} – ${max.toLocaleDateString()}`;
      }
    }

    // Write upload log
    try {
      await logCsvUpload({
        projectId,
        filename: parsed.filename,
        rowsAttempted: usableRows.length,
        rowsImported: totalImported,
        rowsSkipped: totalSkipped,
      });
    } catch {
      // Non-fatal — don't block the user
    }

    setDoneResult({
      imported: totalImported,
      skipped: totalSkipped,
      totalCost: totalCostAccum,
      dateRange,
    });
    setStep("done");
    onImportComplete?.();
  }

  const visibleSteps: Step[] = ["upload", "map", "preview"];
  const stepIndex = visibleSteps.indexOf(step as Step);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="relative w-full max-w-2xl rounded-[var(--radius-xl)] bg-white shadow-[var(--shadow-lg)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
          <h2 className="font-display text-lg font-semibold">Import CSV data</h2>
          <button
            onClick={onClose}
            className="rounded p-1 text-[var(--fg-subtle)] hover:bg-[var(--neutral-lightest)] hover:text-[var(--fg)]"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Step pill indicator */}
        {step !== "progress" && step !== "done" && (
          <div className="flex items-center gap-2 border-b border-[var(--border)] px-6 py-3">
            {visibleSteps.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <span
                  className={[
                    "rounded-full px-3 py-0.5 text-xs font-medium",
                    i === stepIndex
                      ? "bg-[var(--accent)] text-white"
                      : i < stepIndex
                      ? "bg-[var(--accent)]/20 text-[var(--accent)]"
                      : "bg-[var(--neutral-lightest)] text-[var(--fg-subtle)]",
                  ].join(" ")}
                >
                  {i + 1}. {STEP_LABELS[s]}
                </span>
                {i < visibleSteps.length - 1 && (
                  <span className="text-[var(--fg-subtle)]">›</span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Body */}
        <div className="px-6 py-5">
          {step === "upload" && (
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-[var(--fg)]">
                  Project API key <span className="font-normal text-[var(--fg-subtle)]">(optional)</span>
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Leave blank to use your sign-in, or apm_…"
                  className="w-full rounded-[var(--radius-md)] border border-[var(--border)] px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                />
                <p className="mt-1 text-xs text-[var(--fg-subtle)]">
                  If empty, the import uses your current session. If set, the key is only sent with each
                  ingest request and is not stored.
                </p>
              </div>
              <DropZone onParsed={handleParsed} onError={setParseError} />
              {parseError && (
                <p className="text-sm text-red-600">{parseError}</p>
              )}
            </div>
          )}

          {step === "map" && parsed && (
            <ColumnMapper headers={parsed.headers} onConfirm={handleMappingConfirmed} />
          )}

          {step === "preview" && parsed && mapping && (
            <ImportPreview
              headers={parsed.headers}
              rows={parsed.rows}
              mapping={mapping}
              totalRows={parsed.rows.length}
              onConfirm={handleImport}
              onBack={() => setStep("map")}
            />
          )}

          {step === "progress" && (
            <ImportProgress
              imported={importedCount}
              total={parsed?.rows.length ?? 0}
              error={progressError ?? undefined}
            />
          )}

          {step === "done" && doneResult && (
            <div className="space-y-4 py-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
                  <svg className="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="font-display text-base font-semibold">Import complete</h3>
              </div>
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[var(--fg-muted)]">Events imported</dt>
                  <dd className="font-mono">{doneResult.imported.toLocaleString()}</dd>
                </div>
                {doneResult.skipped > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-[var(--fg-muted)]">Duplicates skipped</dt>
                    <dd className="font-mono">{doneResult.skipped.toLocaleString()}</dd>
                  </div>
                )}
                {doneResult.totalCost > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-[var(--fg-muted)]">Total cost (from file)</dt>
                    <dd className="font-mono">${doneResult.totalCost.toFixed(4)}</dd>
                  </div>
                )}
                {doneResult.dateRange && (
                  <div className="flex justify-between">
                    <dt className="text-[var(--fg-muted)]">Date range</dt>
                    <dd>{doneResult.dateRange}</dd>
                  </div>
                )}
              </dl>
              <div className="pt-2">
                <button
                  onClick={onDone}
                  className="rounded-[var(--radius-md)] bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
                >
                  View in dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
