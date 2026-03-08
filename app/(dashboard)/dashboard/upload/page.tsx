"use client";

import { useState } from "react";
import Papa from "papaparse";
import { Card } from "@/components/ui/card";

interface ParsedResult {
  rows: Record<string, string>[];
  errors: string[];
}

interface ImportResponse {
  imported: number;
  failed: number;
  rowErrors: Array<{ row: number; message: string }>;
  error?: string;
}

export default function UploadPage() {
  const [result, setResult] = useState<ParsedResult | null>(null);
  const [importState, setImportState] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<ImportResponse | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const onFile = (file: File) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        setImportResult(null);
        setResult({
          rows: res.data,
          errors: res.errors.map((e) => e.message)
        });
      }
    });
  };

  const submitImport = async () => {
    if (!result?.rows.length) return;
    setIsImporting(true);
    setImportState("Importing...");
    setImportResult(null);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows: result.rows })
      });

      const data = (await res.json()) as ImportResponse;
      setImportResult(data);

      if (!res.ok) {
        setImportState(`Import failed: ${data.error ?? "Unknown error"}`);
        return;
      }

      setImportState(`Imported ${data.imported} row(s). Failed ${data.failed} row(s).`);
    } catch {
      setImportState("Import failed: network or server error");
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-xl font-semibold">CSV Upload & Import</h2>
        <p className="text-sm text-muted">
          Upload student progress data. Required columns are documented in README.
        </p>
        <input
          className="mt-4 block w-full text-sm"
          type="file"
          accept=".csv"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onFile(file);
          }}
        />
        {result?.errors.length ? (
          <div className="mt-3 rounded border border-rose-300/30 bg-rose-400/10 p-3 text-sm text-rose-200">
            {result.errors.map((error) => (
              <p key={error}>{error}</p>
            ))}
          </div>
        ) : null}
        {result?.rows.length ? (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-emerald-300">Parsed {result.rows.length} rows successfully.</p>
            <button
              onClick={submitImport}
              className="rounded bg-brand px-4 py-2 text-sm font-semibold text-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isImporting}
            >
              {isImporting ? "Importing..." : "Validate & Import"}
            </button>
          </div>
        ) : null}

        {importState && <p className="mt-3 text-sm text-slate-300">{importState}</p>}

        {importResult?.rowErrors?.length ? (
          <div className="mt-4 rounded border border-amber-300/30 bg-amber-400/10 p-3 text-sm text-amber-100">
            <p className="mb-2 font-semibold">Row-level issues</p>
            <ul className="list-inside list-disc space-y-1">
              {importResult.rowErrors.slice(0, 20).map((rowError) => (
                <li key={`${rowError.row}-${rowError.message}`}>
                  Row {rowError.row}: {rowError.message}
                </li>
              ))}
            </ul>
            {importResult.rowErrors.length > 20 ? (
              <p className="mt-2 text-xs text-amber-200">
                Showing first 20 errors of {importResult.rowErrors.length}.
              </p>
            ) : null}
          </div>
        ) : null}
      </Card>
    </div>
  );
}
