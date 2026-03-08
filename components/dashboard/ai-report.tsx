"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";

interface AiReport {
  executiveSummary: string;
  strengths: string[];
  concerns: string[];
  recommendations: string[];
  familyNarrative: string;
}

export function AIReport({ studentId }: { studentId: string }) {
  const [report, setReport] = useState<AiReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/ai/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId })
    });

    if (!res.ok) {
      setError("Could not generate report.");
      setLoading(false);
      return;
    }

    const data = await res.json();
    setReport(data);
    setLoading(false);
  };

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">AI Progress Report</h3>
        <button className="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-slate-900" onClick={generate} disabled={loading}>
          {loading ? "Generating..." : "Generate Report"}
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}
      {report && (
        <div className="mt-4 space-y-4 text-sm">
          <section>
            <h4 className="font-semibold">Executive Summary</h4>
            <p className="text-slate-300">{report.executiveSummary}</p>
          </section>
          <section>
            <h4 className="font-semibold">Strengths</h4>
            <ul className="list-inside list-disc text-slate-300">{report.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
          </section>
          <section>
            <h4 className="font-semibold">Concerns</h4>
            <ul className="list-inside list-disc text-slate-300">{report.concerns.map((s) => <li key={s}>{s}</li>)}</ul>
          </section>
          <section>
            <h4 className="font-semibold">Recommendations</h4>
            <ul className="list-inside list-disc text-slate-300">{report.recommendations.map((s) => <li key={s}>{s}</li>)}</ul>
          </section>
          <section>
            <h4 className="font-semibold">Family-friendly Narrative</h4>
            <p className="text-slate-300">{report.familyNarrative}</p>
          </section>
        </div>
      )}
    </Card>
  );
}
