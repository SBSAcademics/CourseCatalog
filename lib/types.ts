export type RiskLevel = "low" | "medium" | "high";

export interface Student {
  id: string;
  first_name: string;
  last_name: string;
  grade_level: number;
  advisor: string;
  risk_level: RiskLevel;
  email: string | null;
  enrolled_at: string;
}

export interface Course {
  id: string;
  student_id: string;
  name: string;
  teacher: string;
  term: string;
  percent_complete: number;
}

export interface Grade {
  id: string;
  student_id: string;
  course_id: string;
  assignment: string;
  score: number;
  possible_score: number;
  status: "submitted" | "missing" | "late";
  due_date: string;
}

export interface Attendance {
  id: string;
  student_id: string;
  date: string;
  status: "present" | "absent" | "tardy";
}

export interface Note {
  id: string;
  student_id: string;
  created_at: string;
  category: string;
  content: string;
  created_by: string;
}

export interface Milestone {
  id: string;
  student_id: string;
  title: string;
  date: string;
  status: "achieved" | "upcoming" | "missed";
}

export interface StudentProfile extends Student {
  courses: Course[];
  grades: Grade[];
  attendance: Attendance[];
  notes: Note[];
  milestones: Milestone[];
}
