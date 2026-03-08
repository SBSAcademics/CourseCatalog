import { createClient } from "@/lib/supabase-server";
import { Student, StudentProfile } from "@/lib/types";

export async function getStudents(filters?: {
  grade?: string;
  advisor?: string;
  risk?: string;
}) {
  const supabase = createClient();
  let query = supabase.from("students").select("*").order("last_name");

  if (filters?.grade) query = query.eq("grade_level", Number(filters.grade));
  if (filters?.advisor) query = query.eq("advisor", filters.advisor);
  if (filters?.risk) query = query.eq("risk_level", filters.risk);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Student[];
}

export async function getStudentProfile(studentId: string) {
  const supabase = createClient();

  const [studentRes, coursesRes, gradesRes, attendanceRes, notesRes, milestonesRes] =
    await Promise.all([
      supabase.from("students").select("*").eq("id", studentId).single(),
      supabase.from("courses").select("*").eq("student_id", studentId),
      supabase.from("grades").select("*").eq("student_id", studentId),
      supabase
        .from("attendance")
        .select("*")
        .eq("student_id", studentId)
        .order("date", { ascending: true }),
      supabase
        .from("notes")
        .select("*")
        .eq("student_id", studentId)
        .order("created_at", { ascending: false }),
      supabase
        .from("milestones")
        .select("*")
        .eq("student_id", studentId)
        .order("date", { ascending: true })
    ]);

  if (studentRes.error) throw studentRes.error;
  if (!studentRes.data) return null;

  return {
    ...studentRes.data,
    courses: coursesRes.data ?? [],
    grades: gradesRes.data ?? [],
    attendance: attendanceRes.data ?? [],
    notes: notesRes.data ?? [],
    milestones: milestonesRes.data ?? []
  } as StudentProfile;
}

export async function getFilterOptions() {
  const supabase = createClient();
  const { data } = await supabase.from("students").select("grade_level,advisor");
  const grades = [...new Set((data ?? []).map((s) => s.grade_level))].sort();
  const advisors = [...new Set((data ?? []).map((s) => s.advisor))].sort();
  return { grades, advisors };
}
