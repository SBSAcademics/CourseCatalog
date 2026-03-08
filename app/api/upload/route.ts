import { NextResponse } from "next/server";
import { z } from "zod";
import { csvRowSchema } from "@/lib/csv";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { createClient as createServerClient } from "@/lib/supabase-server";

const payloadSchema = z.object({
  rows: z.array(z.record(z.string())).min(1).max(5000)
});

async function requireAuthenticatedUser() {
  const supabase = createServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  return user;
}

export async function POST(req: Request) {
  try {
    const user = await requireAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { rows } = payloadSchema.parse(body);

    let imported = 0;
    const rowErrors: Array<{ row: number; message: string }> = [];

    for (const [index, rawRow] of rows.entries()) {
      try {
        const row = csvRowSchema.parse(rawRow);

        let studentId: string | null = null;

        if (row.email) {
          const { data: student, error: studentError } = await supabaseAdmin
            .from("students")
            .upsert(
              {
                first_name: row.first_name,
                last_name: row.last_name,
                email: row.email,
                grade_level: row.grade_level,
                advisor: row.advisor,
                risk_level: row.risk_level
              },
              { onConflict: "email" }
            )
            .select("id")
            .single();

          if (studentError) throw studentError;
          studentId = student?.id ?? null;
        } else {
          const { data: existing, error: existingError } = await supabaseAdmin
            .from("students")
            .select("id")
            .eq("first_name", row.first_name)
            .eq("last_name", row.last_name)
            .eq("grade_level", row.grade_level)
            .eq("advisor", row.advisor)
            .maybeSingle();

          if (existingError) throw existingError;

          if (existing?.id) {
            studentId = existing.id;
            const { error: updateStudentError } = await supabaseAdmin
              .from("students")
              .update({ risk_level: row.risk_level })
              .eq("id", studentId);
            if (updateStudentError) throw updateStudentError;
          } else {
            const { data: created, error: createError } = await supabaseAdmin
              .from("students")
              .insert({
                first_name: row.first_name,
                last_name: row.last_name,
                email: null,
                grade_level: row.grade_level,
                advisor: row.advisor,
                risk_level: row.risk_level
              })
              .select("id")
              .single();

            if (createError) throw createError;
            studentId = created?.id ?? null;
          }
        }

        if (!studentId) {
          rowErrors.push({ row: index + 1, message: "Could not resolve student" });
          continue;
        }

        const { data: course, error: courseError } = await supabaseAdmin
          .from("courses")
          .upsert(
            {
              student_id: studentId,
              name: row.course_name,
              teacher: row.teacher,
              term: row.term,
              percent_complete: row.percent_complete
            },
            { onConflict: "student_id,name,teacher,term" }
          )
          .select("id")
          .single();

        if (courseError || !course?.id) throw courseError ?? new Error("Course insert failed");

        const [gradeRes, attendanceRes, notesRes, milestonesRes] = await Promise.all([
          supabaseAdmin.from("grades").upsert(
            {
              student_id: studentId,
              course_id: course.id,
              assignment: row.assignment,
              score: row.score,
              possible_score: row.possible_score,
              status: row.status,
              due_date: row.due_date
            },
            { onConflict: "student_id,assignment,due_date" }
          ),
          supabaseAdmin.from("attendance").upsert(
            {
              student_id: studentId,
              date: row.attendance_date,
              status: row.attendance_status
            },
            { onConflict: "student_id,date" }
          ),
          row.note_content
            ? supabaseAdmin.from("notes").insert({
                student_id: studentId,
                category: row.note_category,
                content: row.note_content,
                created_by: `CSV Import (${user.email ?? "admin"})`
              })
            : Promise.resolve({ error: null }),
          row.milestone_title && row.milestone_date
            ? supabaseAdmin.from("milestones").upsert(
                {
                  student_id: studentId,
                  title: row.milestone_title,
                  date: row.milestone_date,
                  status: row.milestone_status
                },
                { onConflict: "student_id,title,date" }
              )
            : Promise.resolve({ error: null })
        ]);

        const firstError =
          gradeRes.error ?? attendanceRes.error ?? notesRes.error ?? milestonesRes.error;

        if (firstError) throw firstError;

        imported += 1;
      } catch (rowError) {
        rowErrors.push({
          row: index + 1,
          message: rowError instanceof Error ? rowError.message : "Unknown row import error"
        });
      }
    }

    return NextResponse.json({ imported, failed: rowErrors.length, rowErrors });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "Validation failed" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Import failed" },
      { status: 500 }
    );
  }
}
