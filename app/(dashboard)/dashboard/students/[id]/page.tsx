import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AIReport } from "@/components/dashboard/ai-report";
import { AttendanceChart, GradeTrendChart, ProgressChart } from "@/components/dashboard/student-charts";
import { getStudentProfile } from "@/lib/data";
import { format } from "date-fns";

export default async function StudentDetailPage({ params }: { params: { id: string } }) {
  const profile = await getStudentProfile(params.id);
  if (!profile) notFound();

  const avgGrade =
    profile.grades.reduce((acc, grade) => acc + (grade.score / grade.possible_score) * 100, 0) /
      Math.max(profile.grades.length, 1) ||
    0;
  const missing = profile.grades.filter((grade) => grade.status === "missing").length;
  const attendanceRate =
    (profile.attendance.filter((a) => a.status === "present").length /
      Math.max(profile.attendance.length, 1)) *
    100;

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">
              {profile.first_name} {profile.last_name}
            </h2>
            <p className="text-muted">
              Grade {profile.grade_level} • Advisor {profile.advisor}
            </p>
          </div>
          <Badge tone={profile.risk_level === "high" ? "danger" : profile.risk_level === "medium" ? "warning" : "success"}>
            {profile.risk_level.toUpperCase()} RISK
          </Badge>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card><p className="text-sm text-muted">Average Grade</p><p className="text-2xl font-semibold">{avgGrade.toFixed(1)}%</p></Card>
        <Card><p className="text-sm text-muted">Attendance Rate</p><p className="text-2xl font-semibold">{attendanceRate.toFixed(1)}%</p></Card>
        <Card><p className="text-sm text-muted">Missing Assignments</p><p className="text-2xl font-semibold">{missing}</p></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 text-lg font-semibold">Course Progress</h3>
          <ProgressChart data={profile.courses.map((c) => ({ course: c.name, percent_complete: c.percent_complete }))} />
        </Card>
        <Card>
          <h3 className="mb-3 text-lg font-semibold">Attendance Trend</h3>
          <AttendanceChart
            data={profile.attendance.map((a) => ({
              date: format(new Date(a.date), "MMM d"),
              attendance_score: a.status === "present" ? 100 : a.status === "tardy" ? 60 : 0
            }))}
          />
        </Card>
      </div>

      <Card>
        <h3 className="mb-3 text-lg font-semibold">Grade Trend</h3>
        <GradeTrendChart
          data={profile.grades.map((grade) => ({
            assignment: grade.assignment,
            score: Number(((grade.score / grade.possible_score) * 100).toFixed(1))
          }))}
        />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 text-lg font-semibold">Milestones & Notes Timeline</h3>
          <div className="space-y-3">
            {profile.milestones.map((m) => (
              <div key={m.id} className="rounded border border-white/10 p-3">
                <p className="font-medium">{m.title}</p>
                <p className="text-sm text-muted">{format(new Date(m.date), "PP")} • {m.status}</p>
              </div>
            ))}
            {profile.notes.map((note) => (
              <div key={note.id} className="rounded border border-white/10 p-3">
                <p className="font-medium">{note.category}</p>
                <p className="text-sm text-slate-300">{note.content}</p>
                <p className="mt-1 text-xs text-muted">{format(new Date(note.created_at), "PPp")} • {note.created_by}</p>
              </div>
            ))}
          </div>
        </Card>
        <AIReport studentId={profile.id} />
      </div>
    </div>
  );
}
