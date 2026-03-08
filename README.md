# Student Progress Admin (Next.js + Supabase)

Production-ready admin dashboard for school administrators to track student progress, upload CSV data, and generate AI reports.

## Stack
- Next.js 14 App Router + TypeScript
- Tailwind CSS
- Supabase (Auth + Postgres)
- OpenAI API (structured JSON report generation)
- Recharts for visual dashboard charts

## Features
- Admin login with protected `/dashboard` routes
- CSV upload workflow with validation, row-level error reporting, and idempotent import
- Supabase schema for students, courses, grades, attendance, notes, milestones
- Student list page with filters (grade/advisor/risk)
- Student detail page with summary cards, progress/attendance charts, missing work indicators, milestone+notes timeline
- AI report endpoint returning structured JSON:
  - executiveSummary
  - strengths
  - concerns
  - recommendations
  - familyNarrative
- Seed SQL for realistic starter data
- Optional Google Sheets integration hook endpoint (`/api/google/sync`)

## Local setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env template and fill values:
   ```bash
   cp .env.example .env.local
   ```
3. Create Supabase project and run SQL:
   - Apply `supabase/schema.sql`
   - Apply `supabase/seed.sql`
4. Create at least one admin user in Supabase Auth (email/password).
5. Start app:
   ```bash
   npm run dev
   ```

## CSV Upload format
Use `sample-student-import.csv` as template. Required headers:

`first_name,last_name,email,grade_level,advisor,risk_level,course_name,teacher,term,percent_complete,assignment,score,possible_score,status,due_date,attendance_date,attendance_status,note_category,note_content,milestone_title,milestone_date,milestone_status`

## AI report endpoint
`POST /api/ai/report`

Request body:
```json
{ "studentId": "uuid" }
```

Returns structured JSON with summary, strengths, concerns, recommendations, and family narrative.

## Deployment
1. Push to GitHub.
2. Deploy to Vercel.
3. Add environment variables in Vercel.
4. Ensure Supabase URL/key env vars and OpenAI key are configured.
5. Set `NEXT_PUBLIC_APP_URL` to your production URL.

## Security notes
- Dashboard routes are session-protected via middleware, and write APIs require authenticated admin sessions.
- Read RLS policies are included in schema.
- CSV import and upserts run through server-side route with service role key.
