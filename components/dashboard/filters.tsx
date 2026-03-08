import Link from "next/link";

export function Filters({
  grades,
  advisors,
  current
}: {
  grades: number[];
  advisors: string[];
  current: { grade?: string; advisor?: string; risk?: string };
}) {
  return (
    <form className="grid gap-3 rounded-2xl border border-white/10 bg-card/70 p-4 md:grid-cols-4">
      <select name="grade" defaultValue={current.grade} className="rounded bg-slate-900 px-3 py-2">
        <option value="">All Grades</option>
        {grades.map((grade) => (
          <option key={grade} value={grade}>
            Grade {grade}
          </option>
        ))}
      </select>
      <select name="advisor" defaultValue={current.advisor} className="rounded bg-slate-900 px-3 py-2">
        <option value="">All Advisors</option>
        {advisors.map((advisor) => (
          <option key={advisor} value={advisor}>
            {advisor}
          </option>
        ))}
      </select>
      <select name="risk" defaultValue={current.risk} className="rounded bg-slate-900 px-3 py-2">
        <option value="">All Risk Levels</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <div className="flex gap-2">
        <button className="rounded bg-brand px-4 py-2 font-semibold text-slate-900" type="submit">
          Apply
        </button>
        <Link className="rounded bg-slate-700 px-4 py-2 font-semibold" href="/dashboard">
          Reset
        </Link>
      </div>
    </form>
  );
}
