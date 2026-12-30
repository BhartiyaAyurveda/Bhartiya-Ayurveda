import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { withoutRetiredCourses } from "@/lib/retired-courses";

// Without this Next.js prerenders the list at build time, so course changes
// made from the dashboard stay invisible until the next deploy.
export const dynamic = "force-dynamic";

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("courses")
    .select("id, course_name, course_name_hindi, course_code, duration_label, sort_order, category, eligibility, career_scope")
    .order("sort_order")
    .limit(1000);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, data: withoutRetiredCourses(data) });
}
