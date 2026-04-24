"use client";

import { useRef, useState } from "react";
import Papa from "papaparse";

export interface ParsedCsv {
  headers: string[];
  rows: Record<string, string>[];
  filename: string;
  fileSize: number;
}

interface Props {
  onParsed: (result: ParsedCsv) => void;
  onError: (msg: string) => void;
}

const MAX_SIZE_BYTES = 50 * 1024 * 1024;
const MAX_ROWS = 50_000;

export function DropZone({ onParsed, onError }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);

  function handleFile(file: File) {
    if (!file.name.endsWith(".csv")) {
      onError("Only .csv files are accepted.");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      onError("File exceeds the 50 MB limit.");
      return;
    }

    setParsing(true);
    const useWorker = file.size > 1024 * 1024;

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      worker: useWorker,
      complete(results) {
        setParsing(false);
        const headers = results.meta.fields ?? [];
        if (headers.length === 0) {
          onError("This file appears to have no column headers. Add a header row and try again.");
          return;
        }
        const rows = results.data as Record<string, string>[];
        if (rows.length === 0) {
          onError("No data rows found in this file.");
          return;
        }
        if (rows.length > MAX_ROWS) {
          onError(`File contains ${rows.length.toLocaleString()} rows, which exceeds the 50,000 row limit.`);
          return;
        }
        onParsed({ headers, rows, filename: file.name, fileSize: file.size });
      },
      error(err) {
        setParsing(false);
        onError(`Failed to parse CSV: ${err.message}`);
      },
    });
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => inputRef.current?.click()}
      className={[
        "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[var(--radius-lg)] border-2 border-dashed px-8 py-14 transition-colors",
        dragging
          ? "border-[var(--accent)] bg-[var(--accent)]/5"
          : "border-[var(--border)] hover:border-[var(--accent)]/50 hover:bg-[var(--neutral-lightest)]",
      ].join(" ")}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={onInputChange}
      />
      <svg className="h-10 w-10 text-[var(--fg-subtle)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
      </svg>
      {parsing ? (
        <p className="text-sm text-[var(--fg-muted)]">Parsing file…</p>
      ) : (
        <>
          <p className="text-sm font-medium text-[var(--fg)]">
            Drop a CSV file here, or <span className="text-[var(--accent)]">click to browse</span>
          </p>
          <p className="text-xs text-[var(--fg-subtle)]">CSV only · max 50 MB · max 50,000 rows</p>
        </>
      )}
    </div>
  );
}
