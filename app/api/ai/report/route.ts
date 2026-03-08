import OpenAI from "openai";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getStudentProfile } from "@/lib/data";
import { createClient as createServerClient } from "@/lib/supabase-server";
import { buildStudentReportInput } from "@/lib/student-metrics";

const requestSchema = z.object({
  studentId: z.string().uuid()
});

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

  const requestBody = await request.json();
  const parsedRequest = requestSchema.safeParse(requestBody);
  if (!parsedRequest.success) {
    return NextResponse.json({ error: parsedRequest.error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
  }

  const profile = await getStudentProfile(parsedRequest.data.studentId);
  if (!profile) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const reportInput = buildStudentReportInput(profile);

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({
      executiveSummary: `${reportInput.student.name} is currently averaging ${reportInput.academics.averageGrade}% with ${reportInput.academics.missingAssignments} missing assignment(s).`,
      strengths: ["Recent coursework data is available", "Attendance and support notes are being tracked"],
      concerns: ["OpenAI API key is not configured for generated narrative"],
      recommendations: ["Set OPENAI_API_KEY in environment", "Regenerate report after key is configured"],
      familyNarrative: `${reportInput.student.name} is making progress, and the school team is monitoring both academics and attendance to support continued growth.`
    });
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const completion = await client.responses.create({
    model: "gpt-4.1-mini",
    input: [
      {
        role: "system",
        content:
          "You are an educational data analyst. Produce concise, actionable progress reports for school administrators and families. Use evidence from provided metrics only."
      },
      {
        role: "user",
        content: `Generate a structured student progress report with this summarized data: ${JSON.stringify(reportInput)}`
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
