import { supabaseAdmin } from "@/lib/supabase";
import { getStudentYearMeta, isYearResultPublished, latestYear, rollNoForYear, yearTitle } from "@/lib/student-year-utils";
import { get6DigitSession } from "@/lib/enrollment-roll-utils";

function computeGrade(pct) {
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 40) return "D";
  return "F";
}

export async function getResultData(registrationId, targetYear = null, targetSessionId = null) {
  const { data: reg, error: regError } = await supabaseAdmin
    .from("student_registrations")
    .select("id, enrollment_no, roll_no, roll_no_2nd_year, roll_no_3rd_year, roll_no_4th_year, candidate_name, father_name, mother_name, dob, course_id, photo_url, status, admit_card_generated_at, exam_session_id, college_id, session_label, academic_session, colleges(college_name, username, city), courses(course_name), result_published_at")
    .eq("id", registrationId)
    .single();

  if (regError || !reg) return { data: null, error: "Registration not found" };
  if (reg.status !== "approved") return { data: null, error: "Registration is not approved yet" };

  // 1. Determine student year (explicit targetYear or active latest year)
  const studentYear = targetYear ? Number(targetYear) : latestYear(reg);
  const activeRollNo = rollNoForYear(reg, studentYear);

  // 2. Resolve exam session for this specific year
  const meta = getStudentYearMeta(reg);
  let resolvedSessionId = targetSessionId || meta.sessions[studentYear];

  if (!resolvedSessionId && studentYear === 1 && reg.exam_session_id) {
    resolvedSessionId = reg.exam_session_id;
  }

  if (!resolvedSessionId && activeRollNo) {
    const rollDigits = get6DigitSession(activeRollNo);
    const { data: allSessions } = await supabaseAdmin
      .from("exam_sessions")
      .select("id, session_name, academic_session, session_label");

    const matchedSess = (allSessions || []).find((s) => {
      const sName = s.session_name || s.academic_session || s.session_label || "";
      return get6DigitSession(sName) === rollDigits;
    });
    if (matchedSess) resolvedSessionId = matchedSess.id;
  }

  if (!resolvedSessionId) {
    resolvedSessionId = reg.exam_session_id;
  }

  let session = null;
  if (resolvedSessionId) {
    const { data: s } = await supabaseAdmin
      .from("exam_sessions")
      .select("id, session_name, session_label, exam_year_label, academic_session")
      .eq("id", resolvedSessionId)
      .maybeSingle();
    session = s;
  }

  const college = reg.colleges;
  const centerName = college?.college_name || "Examination Center";
  const centerCode = college?.username?.toUpperCase() || "BA";
  const courseName = reg.courses?.course_name || reg.course || "";

  let subjectQuery = supabaseAdmin
    .from("course_subjects")
    .select("id, subject_name, subject_code, theory_max, practical_max, ca_max, year_number")
    .eq("course_name", courseName)
    .order("created_at", { ascending: true });

  if (studentYear === 1) {
    subjectQuery = subjectQuery.or("year_number.eq.1,year_number.is.null");
  } else {
    subjectQuery = subjectQuery.eq("year_number", studentYear);
  }

  const { data: subjectRows, error: subjectError } = await subjectQuery;

  if (subjectError) return { data: null, error: subjectError.message };
  if (!subjectRows || subjectRows.length === 0) return { data: null, error: `No subjects defined for Year ${studentYear}` };

  const missingMax = subjectRows.some(s => s.theory_max === null || s.practical_max === null || s.ca_max === null);
  if (missingMax) return { data: null, error: "Max marks not set for all subjects in this course" };

  const subjectIds = subjectRows.map(s => s.id);
  const { data: markRows, error: markError } = await supabaseAdmin
    .from("student_subject_marks")
    .select("subject_id, theory_marks, practical_marks, ca_marks")
    .eq("registration_id", registrationId)
    .in("subject_id", subjectIds);

  if (markError) return { data: null, error: markError.message };

  const markMap = new Map((markRows ?? []).map(m => [m.subject_id, m]));

  let grandTotalObtained = 0;
  let grandTotalMax = 0;
  let anyMissing = false;
  let anyFail = false;

  const rawSession =
    session?.session_label ||
    session?.session_name ||
    session?.academic_session ||
    reg.academic_session ||
    "";
  const sessionLabel = rawSession || "—";

  const examYearLabel = yearTitle(studentYear);

  const subjects = subjectRows.map(s => {
    const totalMax = (s.theory_max ?? 0) + (s.practical_max ?? 0) + (s.ca_max ?? 0);
    const m = markMap.get(s.id);
    grandTotalMax += totalMax;

    if (!m || (m.theory_marks === null && m.practical_marks === null && m.ca_marks === null)) {
      anyMissing = true;
      return { subject_id: s.id, subject_name: s.subject_name, subject_code: s.subject_code, theory_max: s.theory_max, practical_max: s.practical_max, ca_max: s.ca_max, theory_marks: null, practical_marks: null, ca_marks: null, total_marks: null, total_max: totalMax, percentage: null, grade: null, subject_result: null };
    }

    const totalObtained = (m.theory_marks ?? 0) + (m.practical_marks ?? 0) + (m.ca_marks ?? 0);
    const percentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;
    const grade = computeGrade(percentage);
    const subject_result = percentage >= 40 ? "PASS" : "FAIL";
    if (subject_result === "FAIL") anyFail = true;
    grandTotalObtained += totalObtained;

    return { subject_id: s.id, subject_name: s.subject_name, subject_code: s.subject_code, theory_max: s.theory_max, practical_max: s.practical_max, ca_max: s.ca_max, theory_marks: m.theory_marks, practical_marks: m.practical_marks, ca_marks: m.ca_marks, total_marks: totalObtained, total_max: totalMax, percentage: Math.round(percentage * 100) / 100, grade, subject_result };
  });

  const finalResult = anyMissing ? "INCOMPLETE" : anyFail ? "FAIL" : "PASS";

  // Final-year style marksheets also carry the earlier years' totals and a
  // combined total (e.g. "Ist Year / IInd Year / IIIrd Year / Total").
  let yearSummary = null;
  if (studentYear >= 3) {
    const { data: prevSubs } = await supabaseAdmin
      .from("course_subjects")
      .select("id, theory_max, practical_max, ca_max, year_number")
      .eq("course_name", courseName)
      .or(`year_number.lt.${studentYear},year_number.is.null`);

    const prevIds = (prevSubs ?? []).map(s => s.id);
    let prevMarks = [];
    if (prevIds.length) {
      const { data: pm } = await supabaseAdmin
        .from("student_subject_marks")
        .select("subject_id, theory_marks, practical_marks, ca_marks")
        .eq("registration_id", registrationId)
        .in("subject_id", prevIds);
      prevMarks = pm ?? [];
    }
    const prevMarkMap = new Map(prevMarks.map(m => [m.subject_id, m]));

    const perYear = {};
    for (const s of prevSubs ?? []) {
      const y = s.year_number ?? 1;
      const row = (perYear[y] ??= { year: y, max: 0, obtained: 0, subjects: 0, marked: 0 });
      row.subjects += 1;
      row.max += (s.theory_max ?? 0) + (s.practical_max ?? 0) + (s.ca_max ?? 0);
      const m = prevMarkMap.get(s.id);
      if (m && !(m.theory_marks === null && m.practical_marks === null && m.ca_marks === null)) {
        row.marked += 1;
        row.obtained += (m.theory_marks ?? 0) + (m.practical_marks ?? 0) + (m.ca_marks ?? 0);
      }
    }

    const years = Object.values(perYear)
      .filter(r => r.year < studentYear)
      .sort((a, b) => a.year - b.year)
      .map(r => ({ year: r.year, max: r.max, obtained: r.marked === r.subjects ? r.obtained : null }));
    years.push({ year: studentYear, max: grandTotalMax, obtained: anyMissing ? null : grandTotalObtained });

    if (years.length > 1) {
      const complete = years.every(y => y.obtained !== null);
      yearSummary = {
        years,
        total_max: years.reduce((n, y) => n + y.max, 0),
        total_obtained: complete ? years.reduce((n, y) => n + y.obtained, 0) : null,
      };
    }
  }

  const isPublished = isYearResultPublished(reg, studentYear);
  const yearPublishedAt = meta.published[studentYear] || (isPublished ? reg.result_published_at : null);

  return {
    data: {
      enrollment_no: reg.enrollment_no,
      roll_no: activeRollNo,
      candidate_name: reg.candidate_name,
      father_name: reg.father_name,
      mother_name: reg.mother_name,
      dob: reg.dob,
      course: courseName || "—",
      photo_url: reg.photo_url,
      session_label: sessionLabel,
      exam_year_label: examYearLabel,
      student_year: studentYear,
      center_name: centerName,
      center_code: centerCode,
      center_city: college?.city || "",
      subjects,
      grand_total_obtained: grandTotalObtained,
      grand_total_max: grandTotalMax,
      final_result: finalResult,
      year_summary: yearSummary,
      is_published: !!isPublished,
      result_published_at: yearPublishedAt,
    },
    error: null,
  };
}

export async function upsertSubjectMarks(registrationId, marks) {
  const rows = marks.map(m => ({
    registration_id: registrationId,
    subject_id: m.subject_id,
    theory_marks: m.theory_marks,
    practical_marks: m.practical_marks,
    ca_marks: m.ca_marks,
    updated_at: new Date().toISOString(),
  }));

  const { error } = await supabaseAdmin
    .from("student_subject_marks")
    .upsert(rows, { onConflict: "registration_id,subject_id" });

  return { error: error?.message || null };
}
