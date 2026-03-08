import { StudentProfile } from "@/lib/types";

export interface StudentReportInput {
  student: {
    id: string;
    name: string;
    gradeLevel: number;
    advisor: string;
    riskLevel: string;
  };
  academics: {
    averageGrade: number;
    missingAssignments: number;
    lateAssignments: number;
    courseProgress: Array<{ name: string; percentComplete: number }>;
  };
  attendance: {
    totalRecords: number;
    present: number;
    absent: number;
    tardy: number;
    attendanceRate: number;
  };
  supports: {
    notesCount: number;
    latestNotes: Array<{ category: string; content: string; createdAt: string }>;
    upcomingOrMissedMilestones: Array<{ title: string; date: string; status: string }>;
  };
}

export function buildStudentReportInput(profile: StudentProfile): StudentReportInput {
  const gradePercents = profile.grades.map((grade) => (grade.score / grade.possible_score) * 100);
  const averageGrade = gradePercents.length
    ? Number((gradePercents.reduce((acc, value) => acc + value, 0) / gradePercents.length).toFixed(1))
    : 0;

  const present = profile.attendance.filter((record) => record.status === "present").length;
  const absent = profile.attendance.filter((record) => record.status === "absent").length;
  const tardy = profile.attendance.filter((record) => record.status === "tardy").length;
  const totalRecords = profile.attendance.length;
  const attendanceRate = totalRecords
    ? Number(((present / totalRecords) * 100).toFixed(1))
    : 0;

  return {
    student: {
      id: profile.id,
      name: `${profile.first_name} ${profile.last_name}`,
      gradeLevel: profile.grade_level,
      advisor: profile.advisor,
      riskLevel: profile.risk_level
    },
    academics: {
      averageGrade,
      missingAssignments: profile.grades.filter((grade) => grade.status === "missing").length,
      lateAssignments: profile.grades.filter((grade) => grade.status === "late").length,
      courseProgress: profile.courses.map((course) => ({
        name: course.name,
        percentComplete: Number(course.percent_complete)
      }))
    },
    attendance: {
      totalRecords,
      present,
      absent,
      tardy,
      attendanceRate
    },
    supports: {
      notesCount: profile.notes.length,
      latestNotes: profile.notes.slice(0, 5).map((note) => ({
        category: note.category,
        content: note.content,
        createdAt: note.created_at
      })),
      upcomingOrMissedMilestones: profile.milestones
        .filter((milestone) => milestone.status !== "achieved")
        .slice(0, 8)
        .map((milestone) => ({
          title: milestone.title,
          date: milestone.date,
          status: milestone.status
        }))
    }
  };
}
