import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Filters } from "@/components/dashboard/filters";
import { getFilterOptions, getStudents } from "@/lib/data";

export default async function DashboardPage({
  searchParams
}: {
  searchParams: { grade?: string; advisor?: string; risk?: string };
}) {
  const [students, options] = await Promise.all([
    getStudents(searchParams),
    getFilterOptions()
  ]);

  return (
    <div className="space-y-4">
      <Filters grades={options.grades} advisors={options.advisors} current={searchParams} />
      {students.length === 0 ? (
        <Card>
          <h2 className="text-lg font-semibold">No students found</h2>
          <p className="mt-1 text-sm text-muted">
            Adjust the filters or import new records from the CSV Upload page.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {students.map((student) => (
            <Card key={student.id}>
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-semibold">
                    {student.first_name} {student.last_name}
                  </h2>
                  <p className="text-sm text-muted">Grade {student.grade_level}</p>
                  <p className="text-sm text-muted">Advisor: {student.advisor}</p>
                </div>
                <Badge tone={student.risk_level === "high" ? "danger" : student.risk_level === "medium" ? "warning" : "success"}>
                  {student.risk_level.toUpperCase()}
                </Badge>
              </div>
              <div className="mt-4">
                <Link href={`/dashboard/students/${student.id}`} className="text-sm font-medium text-brand">
                  View student profile →
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
