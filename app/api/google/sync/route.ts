import { NextResponse } from "next/server";
import { syncFromGoogleSheets } from "@/lib/google-sheets";
import { createClient as createServerClient } from "@/lib/supabase-server";

export async function POST() {
  const supabase = createServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }

  const result = await syncFromGoogleSheets();
  return NextResponse.json(result, { status: result.ok ? 200 : 202 });
}
