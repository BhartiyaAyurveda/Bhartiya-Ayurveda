// Client-safe helpers that turn getResultData() output into the shape the <Marksheet /> component renders.

export function fmtMarksheetDate(d) {
  if (!d) return "—";
  const p = String(d).split("-");
  if (p.length === 3 && p[0].length === 4) return `${p[2]}-${p[1]}-${p[0]}`;
  return String(d);
}

export function divisionFor(status, pct) {
  if (status === "PASS") {
    if (pct >= 75) return "FIRST DIVISION (WITH DISTINCTION)";
    if (pct >= 60) return "FIRST DIVISION";
    if (pct >= 48) return "SECOND DIVISION";
    return "THIRD DIVISION";
  }
  if (status === "AWAITED") return "RESULT AWAITED";
  return "FAILED";
}

/** @param info the `data` object returned by getResultData() (also what /api/admin/results/bulk returns) */
export function toMarksheetView(info) {
  const grandObt = info.grand_total_obtained ?? 0;
  const grandMax = info.grand_total_max ?? 0;
  const pctNum = grandMax > 0 ? (grandObt / grandMax) * 100 : 0;
  const status = info.final_result === "INCOMPLETE" ? "AWAITED" : info.final_result;

  return {
    name: info.candidate_name,
    fatherName: info.father_name,
    motherName: info.mother_name,
    dob: info.dob ? fmtMarksheetDate(info.dob) : "—",
    rollNo: info.roll_no,
    enrolmentNo: info.enrollment_no,
    institute: info.center_name || "—",
    instituteCode: info.center_code || "",
    city: info.center_city || "",
    course: info.course || "—",
    session: info.session_label || "Annual Examination",
    examYear: info.exam_year_label || "",
    photoUrl: info.photo_url,
    subjects: (info.subjects || []).map((s) => ({
      code: s.subject_code,
      name: s.subject_name,
      thMax: s.theory_max,
      thObt: s.theory_max > 0 || s.theory_marks > 0 ? s.theory_marks : null,
      prMax: s.practical_max,
      prObt: s.practical_max > 0 || s.practical_marks > 0 ? s.practical_marks : null,
      caObt: s.ca_max > 0 || s.ca_marks > 0 ? s.ca_marks : null,
      totalMax: s.total_max ?? (s.theory_max || 0) + (s.practical_max || 0) + (s.ca_max || 0),
      totalObt: s.total_marks ?? 0,
      grade: s.grade || "—",
      pass: s.subject_result === "PASS",
    })),
    yearSummary: info.year_summary || null,
    grandTotalMax: grandMax,
    grandTotalObt: grandObt,
    percentage: pctNum.toFixed(2),
    division: divisionFor(status, pctNum),
    status,
  };
}
