import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected date format YYYY-MM-DD");

export const csvRowSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  email: z.string().email().optional().or(z.literal("")),
  grade_level: z.coerce.number().int().min(1).max(12),
  advisor: z.string().min(1),
  risk_level: z.enum(["low", "medium", "high"]),
  course_name: z.string().min(1),
  teacher: z.string().min(1),
  term: z.string().min(1),
  percent_complete: z.coerce.number().min(0).max(100),
  assignment: z.string().min(1),
  score: z.coerce.number().min(0),
  possible_score: z.coerce.number().min(1),
  status: z.enum(["submitted", "missing", "late"]),
  due_date: isoDate,
  attendance_date: isoDate,
  attendance_status: z.enum(["present", "absent", "tardy"]),
  note_category: z.string().optional().default("general"),
  note_content: z.string().optional().default(""),
  milestone_title: z.string().optional().default(""),
  milestone_date: z.string().optional().default(""),
  milestone_status: z.enum(["achieved", "upcoming", "missed"]).optional().default("upcoming")
});

export type CsvRow = z.infer<typeof csvRowSchema>;
