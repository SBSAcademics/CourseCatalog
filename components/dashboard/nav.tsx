import Link from "next/link";
import { BookOpenCheck, Upload } from "lucide-react";

export function DashboardNav() {
  return (
    <nav className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-card/60 p-4">
      <div>
        <h1 className="text-lg font-semibold">Student Progress Console</h1>
        <p className="text-sm text-muted">Monitor learning outcomes and intervention readiness.</p>
      </div>
      <div className="flex gap-2">
        <Link className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-slate-900" href="/dashboard">
          <BookOpenCheck className="mr-1 inline-block h-4 w-4" /> Students
        </Link>
        <Link className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold" href="/dashboard/upload">
          <Upload className="mr-1 inline-block h-4 w-4" /> CSV Upload
        </Link>
      </div>
    </nav>
  );
}
