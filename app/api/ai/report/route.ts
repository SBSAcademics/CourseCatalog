import OpenAI from "openai";
import { NextResponse } from "next/server";
import { getStudentProfile } from "@/lib/data";
import { createClient as createServerClient } from "@/lib/supabase-server";

const reportSchema = {
  name: "student_progress_report",
  schema: {
    type: "object",
    additionalProperties: false,
    required: [
      "executiveSummary",
      "strengths",
      "concerns",
      "recommendations",
      "familyNarrative"
    ],
    properties: {
      executiveSummary: { type: "string" },
      strengths: { type: "array", items: { type: "string" } },
      concerns: { type: "array", items: { type: "string" } },
      recommendations: { type: "array", items: { type: "string" } },
      familyNarrative: { type: "string" }
    }
  },
  strict: true
} as const;

async function requireAuthenticatedUser() {
  const supabase = createServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  return user;
}

export async function POST(request: Request) {
  const user = await requireAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { studentId } = await request.json();
  if (!studentId) return NextResponse.json({ error: "studentId required" }, { status: 400 });

  const profile = await getStudentProfile(studentId);
  if (!profile) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({
      executiveSummary: `${profile.first_name} is currently monitored with ${profile.grades.length} graded tasks and ${profile.attendance.length} attendance records.`,
      strengths: ["Regular course participation", "Staff has recent notes and milestones tracked"],
      concerns: ["Connect OpenAI API key for AI-authored narrative"],
      recommendations: ["Set OPENAI_API_KEY in environment", "Regenerate report after key is set"],
      familyNarrative: `${profile.first_name} is making progress and the school team is tracking supports closely.`
    });
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const completion = await client.responses.create({
    model: "gpt-4.1-mini",
    input: [
      {
        role: "system",
        content:
          "You are an educational data analyst. Produce concise, actionable progress reports for school administrators and families."
      },
      {
        role: "user",
        content: `Generate a structured student progress report with this data: ${JSON.stringify(profile)}`
      }
    ],
    text: {
      format: {
        type: "json_schema",
        name: reportSchema.name,
        schema: reportSchema.schema,
        strict: true
      }
    }
  });

  try {
    return NextResponse.json(JSON.parse(completion.output_text));
  } catch {
    return NextResponse.json({ error: "AI response parsing failed" }, { status: 502 });
  }
}
