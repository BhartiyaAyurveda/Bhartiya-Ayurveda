import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { getResultData } from "@/lib/result-data";
import { get6DigitSession } from "@/lib/enrollment-roll-utils";
import { pickYearForSession, rollNoForYear, rollIlikeFilter, parseYearOrNull, ROLL_FIELDS } from "@/lib/student-year-utils";

const BATCH_SIZE = 10;

export async function GET(request) {
  const session = await requireAdmin(request);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(request.url);
    const exam_session_id = (searchParams.get("exam_session_id") || "").trim();
    if (!exam_session_id) return NextResponse.json({ error: "exam_session_id required" }, { status: 400 });
    // The id is interpolated into a PostgREST filter below, so only allow plain id characters.
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(exam_session_id)) {
      return NextResponse.json({ error: "Invalid exam_session_id" }, { status: 400 });
    }

    const courseFilter = (searchParams.get("course_name") || "").trim();
    const yearFilter = parseYearOrNull(searchParams.get("year"));

    const { data: examSession } = await supabaseAdmin
      .from("exam_sessions")
      .select("id, session_name, session_label, academic_session")
      .eq("id", exam_session_id)
      .maybeSingle();

    const sessionStr = examSession?.session_name || examSession?.academic_session || examSession?.session_label || "";
    const sessionDigits = get6DigitSession(sessionStr);

    let query = supabaseAdmin
      .from("student_registrations")
      .select("id, candidate_name, roll_no, roll_no_2nd_year, roll_no_3rd_year, roll_no_4th_year, exam_session_id, courses(course_name)")
      .eq("status", "approved");

    if (sessionDigits) {
      query = query.or(`${rollIlikeFilter(sessionDigits)},exam_session_id.eq.${exam_session_id}`);
    } else {
      query = query.eq("exam_session_id", exam_session_id);
    }

    const { data: allStudents, error: fetchErr } = await query;
    if (fetchErr) return NextResponse.json({ error: "Failed to load students" }, { status: 500 });

    // Same selection rules as the bulk admit cards, so both lists always contain the same students.
    const students = (allStudents || []).filter((st) => {
      if (courseFilter && (st.courses?.course_name || "").trim() !== courseFilter) return false;
      if (yearFilter) {
        const roll = st[ROLL_FIELDS[yearFilter]];
        if (!roll) return false;
        const inSession = !sessionDigits || String(roll).includes(sessionDigits) || (yearFilter === 1 && st.exam_session_id === exam_session_id);
        if (!inSession) return false;
      }
      return true;
    });

    const results = [];
    const skipped = [];

    for (let i = 0; i < students.length; i += BATCH_SIZE) {
      const batch = students.slice(i, i + BATCH_SIZE);
      const settled = await Promise.all(
        batch.map(async (student) => {
          const targetYear = yearFilter || pickYearForSession(student, sessionDigits);
          const targetRollNo = targetYear === 1 ? student.roll_no : rollNoForYear(student, targetYear);
          if (!targetRollNo) return null;

          try {
            const { data, error } = await getResultData(student.id, targetYear, exam_session_id);
            if (error) return { skip: { id: student.id, candidate_name: student.candidate_name, roll_no: targetRollNo, reason: error } };
            if (data.final_result === "INCOMPLETE") {
              return { skip: { id: student.id, candidate_name: student.candidate_name, roll_no: targetRollNo, reason: "Marks not fully entered" } };
            }
            return { result: { id: student.id, ...data } };
          } catch {
            return { skip: { id: student.id, candidate_name: student.candidate_name, roll_no: targetRollNo, reason: "Could not load result" } };
          }
        })
      );
      for (const r of settled) {
        if (!r) continue;
        if (r.result) results.push(r.result);
        else skipped.push(r.skip);
      }
    }

    results.sort((a, b) => String(a.roll_no || "").localeCompare(String(b.roll_no || "")));

    return NextResponse.json({ ok: true, results, skipped });
  } catch {
    return NextResponse.json({ error: "Failed to load results" }, { status: 500 });
  }
}
