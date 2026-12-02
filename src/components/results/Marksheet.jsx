"use client";

import { useEffect, useRef } from "react";

/**
 * Print rules shared by every page that shows marksheets. Render ONCE per page (not per marksheet).
 * Each .ms-sheet is one A4 page; the last one doesn't force a trailing blank page.
 */
export function MarksheetPrintStyles() {
  return (
    <style>{`
      .result-marksheet-wrapper.ms-measure { width:748px!important; max-width:748px!important; }
      .result-marksheet-wrapper.ms-measure tbody td, .result-marksheet-wrapper.ms-measure thead th { padding-top:5px!important; padding-bottom:5px!important; padding-left:4px!important; padding-right:4px!important; }
      @media print {
        @page { size: A4 portrait; margin: 6mm; }
        html,body { background:#fff!important; -webkit-print-color-adjust:exact!important; print-color-adjust:exact!important; margin:0!important; padding:0!important; font-size:16px!important; /* same sizes as on screen, so the fit measurement is accurate */ }
        main { min-height:0!important; background:#fff!important; }
        .no-print { display:none!important; }
        .ms-print-section { padding:0!important; margin:0!important; max-width:none!important; }
        .ms-sheet { break-after:page; page-break-after:always; }
        .ms-sheet:last-child { break-after:auto; page-break-after:auto; }
        .result-marksheet-wrapper { width:748px!important; max-width:748px!important; margin:0 auto!important; padding:0!important; box-shadow:none!important; zoom:var(--ms-zoom, 0.84); break-inside:avoid!important; page-break-inside:avoid!important; }
        .result-marksheet-wrapper tbody td, .result-marksheet-wrapper thead th { padding-top:5px!important; padding-bottom:5px!important; padding-left:4px!important; padding-right:4px!important; }
      }
    `}</style>
  );
}

const PRINT_HEIGHT = 1060; // A4 height minus margins, with a little safety room

/**
 * The official Statement of Marks. `data` is the display shape produced by toMarksheetView()
 * (or the equivalent mapping on the public results page).
 *
 * It must always print on ONE A4 page: just before printing, lay it out at the print width, measure it and
 * shrink it only as much as needed (long courses have more subjects / longer names).
 */
export default function Marksheet({ data }) {
  const ref = useRef(null);

  useEffect(() => {
    const fit = () => {
      const el = ref.current;
      if (!el) return;
      el.classList.add("ms-measure");
      el.style.removeProperty("--ms-zoom");
      const height = el.offsetHeight;
      el.classList.remove("ms-measure");
      if (height) el.style.setProperty("--ms-zoom", String(Math.min(1, Math.floor((PRINT_HEIGHT / height) * 1000) / 1000)));
    };
    const reset = () => ref.current?.style.removeProperty("--ms-zoom");

    window.addEventListener("beforeprint", fit);
    window.addEventListener("afterprint", reset);
    return () => {
      window.removeEventListener("beforeprint", fit);
      window.removeEventListener("afterprint", reset);
    };
  }, []);

  if (!data) return null;
  const resultData = data;

  return (
    <div className="ms-sheet">
      <div ref={ref} className="result-marksheet-wrapper w-full max-w-[860px] mx-auto font-sans text-[#0F172A] shadow-2xl print:shadow-none">
              {/* ── CLEAN ACADEMIC SINGLE SOLID BORDER ── */}
              <div className="relative bg-white overflow-hidden" style={{ border: "2px solid #0B1E36" }}>

                {/* Watermark */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center select-none overflow-hidden" style={{ zIndex: 20 }} aria-hidden="true">
                  <img src="/logo.png" alt="" style={{ width: 360, height: 360, objectFit: "contain", opacity: 0.10 }} />
                </div>

                <div className="relative z-10">

                      {/* ── 1. HEADER BAND ── */}
                      <div style={{ background: "linear-gradient(135deg,#071527 0%,#0B1E36 40%,#132E52 100%)" }} className="px-5 py-4 flex items-center gap-4">
                        {/* Left logo */}
                        <div className="shrink-0 w-[90px] h-[90px] rounded-full bg-white flex items-center justify-center shadow-xl"
                          style={{ border: "2.5px solid #C59B3F", boxShadow: "0 0 0 4px #C59B3F30, 0 4px 16px #00000060" }}>
                          <img src="/logo.png" alt="BA Logo" style={{ width: 78, height: 78, objectFit: "contain" }} />
                        </div>
                        {/* Center text */}
                        <div className="flex-1 text-center">
                          <div className="text-[#E4BF64] text-[18px] sm:text-[20px] font-extrabold tracking-wide leading-tight" style={{ fontFamily: "'Noto Sans Devanagari', sans-serif" }}>
                            भारतीय आयुर्वेदा योग एवं प्राकृतिक चिकित्सा परिषद्
                          </div>
                          <h1 className="text-white text-[12px] sm:text-[13px] font-bold tracking-[0.16em] uppercase leading-tight mt-1">
                            Bhartiya Ayurveda Yoga Evam Prakritik Chikitsa Parishad
                          </h1>
                          <div className="flex items-center justify-center gap-2 mt-1.5">
                            <div className="h-px flex-1 max-w-[80px]" style={{ background: "linear-gradient(90deg,transparent,#C59B3F)" }}></div>
                            <span className="text-[#A2B7CF] text-[8.5px] font-medium tracking-wider whitespace-nowrap px-1">
                              Regd. Under Indian Trust Act 2013 &nbsp;✦&nbsp; ISO 9001:2015 Certified
                            </span>
                            <div className="h-px flex-1 max-w-[80px]" style={{ background: "linear-gradient(90deg,#C59B3F,transparent)" }}></div>
                          </div>
                        </div>
                        {/* Right spacer */}
                        <div className="shrink-0 w-[76px] hidden sm:block"></div>
                      </div>

                      {/* Gold stripe */}
                      <div style={{ height: 4, background: "linear-gradient(90deg,#8C671D,#C59B3F,#E4BF64,#C59B3F,#8C671D)" }}></div>

                      {/* ── 2. DOCUMENT TITLE ── */}
                      <div style={{ background: "linear-gradient(180deg,#F5F8FB,#EBF1F7)" }} className="py-2.5 px-6 text-center border-b border-[#D0DCE7]">
                        <div className="flex items-center justify-center gap-3">
                          <div className="h-px flex-1" style={{ background: "linear-gradient(90deg,transparent,#C59B3F)" }}></div>
                          <div>
                            <div className="text-[#0B1E36] font-extrabold text-[13px] tracking-[0.2em] uppercase">Statement of Marks &nbsp;/&nbsp; अंक तालिका</div>
                            <div className="text-[#8C671D] text-[11px] font-bold tracking-wider mt-0.5">{[resultData.examYear, resultData.session].filter(Boolean).join("  •  ")}</div>
                          </div>
                          <div className="h-px flex-1" style={{ background: "linear-gradient(90deg,#C59B3F,transparent)" }}></div>
                        </div>
                      </div>

                      <div className="px-5 sm:px-6 pt-4 pb-8 print:px-4 print:pt-3 print:pb-8 space-y-3">

                        {/* ── 3. CANDIDATE DETAILS + PHOTO ── */}
                        <div className="overflow-hidden bg-white" style={{ border: "1px solid #C59B3F", borderRadius: 4 }}>
                          <div style={{ background: "linear-gradient(90deg,#0B1E36,#132E52)" }} className="px-4 py-1.5 flex items-center gap-2">
                            <span style={{ width: 3, height: 14, background: "#C59B3F", borderRadius: 2, flexShrink: 0, display: "inline-block" }}></span>
                            <span className="text-[9.5px] font-extrabold text-white uppercase tracking-[0.15em]">Candidate &amp; Examination Particulars</span>
                          </div>
                          <div className="flex items-stretch">
                            <div className="flex-1 divide-y divide-dashed" style={{ borderColor: "#E2E8F0" }}>
                              {[
                                [["Candidate Name", resultData.name?.toUpperCase(), true], ["Roll Number", resultData.rollNo, true, true]],
                                [["Father's Name", resultData.fatherName?.toUpperCase()], ["Enrollment No.", resultData.enrolmentNo, false, true]],
                                [["Mother's Name", resultData.motherName?.toUpperCase()], ["Date of Birth", resultData.dob || "—"]],
                                [["Session", resultData.session || "—", true], ["Exam Year", resultData.examYear || "—", true]],
                              ].map((row, ri) => (
                                <div key={ri} className="grid grid-cols-2" style={{ borderBottom: "1px dashed #E2E8F0" }}>
                                  {row.map(([label, val, bold, mono]) => (
                                    <div key={label} className="flex items-center gap-2 px-4 py-[5px]">
                                      <span style={{ color: "#64748b", fontSize: 9.5, fontWeight: 600, minWidth: 96, flexShrink: 0 }}>{label}</span>
                                      <span style={{ color: "#94a3b8", fontSize: 10 }}>:</span>
                                      <span style={{ color: "#0B1E36", fontSize: bold ? 11.5 : 10.5, fontWeight: 700, fontFamily: mono ? "monospace" : undefined, letterSpacing: mono ? "0.05em" : undefined }}>{val}</span>
                                    </div>
                                  ))}
                                </div>
                              ))}
                              <div className="flex items-start gap-2 px-4 py-[5px]" style={{ borderBottom: "1px dashed #E2E8F0" }}>
                                <span style={{ color: "#64748b", fontSize: 9.5, fontWeight: 600, minWidth: 96, flexShrink: 0, marginTop: 1 }}>Programme / Course</span>
                                <span style={{ color: "#94a3b8", fontSize: 10, marginTop: 1 }}>:</span>
                                <span style={{ color: "#0B1E36", fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", lineHeight: 1.4 }}>{resultData.course}</span>
                              </div>
                              <div className="flex items-start gap-2 px-4 py-[6px]">
                                <span style={{ color: "#64748b", fontSize: 9.5, fontWeight: 600, minWidth: 96, flexShrink: 0, marginTop: 1 }}>Affiliated Institution</span>
                                <span style={{ color: "#94a3b8", fontSize: 10, marginTop: 1 }}>:</span>
                                <span style={{ color: "#0B1E36", fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", lineHeight: 1.4 }}>
                                  {resultData.institute}{resultData.city ? `, ${resultData.city}` : ""}
                                  {resultData.instituteCode ? <span style={{ color: "#C59B3F", fontFamily: "monospace", fontWeight: 600, textTransform: "none", fontSize: 9, marginLeft: 4 }}>({resultData.instituteCode})</span> : ""}
                                </span>
                              </div>
                            </div>
                            {/* Photo */}
                            <div className="shrink-0 w-[96px] flex flex-col items-center justify-center gap-1 p-2" style={{ borderLeft: "1px dashed #E2E8F0", background: "#F8FAFC" }}>
                              <div style={{ border: "2px solid #0B1E36", width: 78, height: 100, overflow: "hidden", background: "#F1F5F9", position: "relative", boxShadow: "2px 2px 6px #0003" }}>
                                {resultData.photoUrl ? (
                                  <img src={resultData.photoUrl} alt={resultData.name} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
                                    onError={(e) => { e.target.style.display = "none"; e.target.parentNode.querySelector(".photo-placeholder").style.display = "flex"; }} />
                                ) : null}
                                <div className="photo-placeholder absolute inset-0 flex-col items-center justify-center gap-1" style={{ display: resultData.photoUrl ? "none" : "flex" }}>
                                  <svg style={{ width: 24, height: 24, color: "#0B1E3640" }} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                                  </svg>
                                  <span style={{ fontSize: 7, fontWeight: 700, color: "#0B1E3650", textAlign: "center", lineHeight: 1.3, textTransform: "uppercase" }}>Candidate<br />Photo</span>
                                </div>
                              </div>
                              <div style={{ fontSize: 7.5, color: "#64748b", textAlign: "center" }}>Passport Size</div>
                            </div>
                          </div>
                        </div>

                        {/* ── 4. MARKS TABLE ── */}
                        <div className="overflow-hidden bg-white" style={{ border: "1px solid #C59B3F", borderRadius: 4 }}>
                          <div style={{ background: "linear-gradient(90deg,#0B1E36,#132E52)" }} className="px-4 py-1.5 flex items-center gap-2">
                            <span style={{ width: 3, height: 14, background: "#C59B3F", borderRadius: 2, flexShrink: 0, display: "inline-block" }}></span>
                            <span className="text-[9.5px] font-extrabold text-white uppercase tracking-[0.15em]">Subject-Wise Marks / विषयवार अंक</span>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left">
                              <thead>
                                <tr style={{ background: "#0B1E36" }} className="text-white">
                                  <th className="py-2.5 px-2 text-center font-bold uppercase tracking-wide border-r border-white/10" style={{ width: "12%", fontSize: 11 }}>Code</th>
                                  <th className="py-2.5 px-3 font-bold uppercase tracking-wide border-r border-white/10" style={{ width: "30%", fontSize: 11 }}>Subject Name</th>
                                  <th className="py-2.5 px-2 text-center font-bold uppercase tracking-wide border-r border-white/10" style={{ width: "8%", fontSize: 10.5 }}>Max<br /><span style={{ fontWeight: 400, fontSize: 8.5, color: "rgba(255,255,255,0.6)", textTransform: "none" }}>Marks</span></th>
                                  <th className="py-2.5 px-2 text-center font-bold uppercase tracking-wide border-r border-white/10" style={{ width: "9%", fontSize: 10.5 }}>Theory<br /><span style={{ fontWeight: 400, fontSize: 8.5, color: "rgba(255,255,255,0.6)", textTransform: "none" }}>Obtained</span></th>
                                  <th className="py-2.5 px-2 text-center font-bold uppercase tracking-wide border-r border-white/10" style={{ width: "9%", fontSize: 10.5 }}>Practical<br /><span style={{ fontWeight: 400, fontSize: 8.5, color: "rgba(255,255,255,0.6)", textTransform: "none" }}>Obtained</span></th>
                                  <th className="py-2.5 px-2 text-center font-bold uppercase tracking-wide border-r border-white/10" style={{ width: "7%", fontSize: 10.5 }}>CA<br /><span style={{ fontWeight: 400, fontSize: 8.5, color: "rgba(255,255,255,0.6)", textTransform: "none" }}>Marks</span></th>
                                  <th className="py-2.5 px-2 text-center font-bold uppercase tracking-wide border-r border-white/10" style={{ width: "8%", fontSize: 10.5 }}>Total<br /><span style={{ fontWeight: 400, fontSize: 8.5, color: "rgba(255,255,255,0.6)", textTransform: "none" }}>Obtained</span></th>
                                  <th className="py-2.5 px-2 text-center font-bold uppercase tracking-wide" style={{ width: "7%", fontSize: 11 }}>Grade</th>
                                </tr>
                              </thead>
                              <tbody>
                                {resultData.subjects.map((sub, idx) => (
                                  <tr key={idx} style={{ background: !sub.pass ? "#fff1f2" : idx % 2 === 0 ? "#ffffff" : "#F8FAFC", borderBottom: "1px solid #E2E8F0" }}>
                                    <td className="py-2.5 px-2 text-center font-mono font-extrabold whitespace-nowrap border-r border-slate-200" style={{ color: "#8C671D", fontSize: 11 }}>{sub.code}</td>
                                    <td className="py-2.5 px-3 border-r border-slate-200 break-words" style={{ fontWeight: 700, color: "#0B1E36", fontSize: 12 }}>{String(sub.name || "").replace(/,(?=S)/g, ", ")}</td>
                                    <td className="py-2.5 px-2 text-center border-r border-slate-200" style={{ color: "#64748b", fontWeight: 600, fontSize: 11 }}>{sub.totalMax}</td>
                                    <td className="py-2.5 px-2 text-center font-mono border-r border-slate-200" style={{ fontWeight: 700, color: "#0B1E36", fontSize: 11.5 }}>{sub.thObt ?? "—"}</td>
                                    <td className="py-2.5 px-2 text-center font-mono border-r border-slate-200" style={{ fontWeight: 700, color: "#0B1E36", fontSize: 11.5 }}>{sub.prObt ?? "—"}</td>
                                    <td className="py-2.5 px-2 text-center font-mono border-r border-slate-200" style={{ fontWeight: 600, color: "#64748b", fontSize: 11 }}>{sub.caObt !== null && sub.caObt !== undefined && sub.caObt !== "" ? sub.caObt : "—"}</td>
                                    <td className={`py-2.5 px-2 text-center font-mono font-extrabold border-r border-slate-200 ${!sub.pass ? "text-red-600" : "text-[#0B1E36]"}`} style={{ fontSize: 14 }}>{sub.totalObt}</td>
                                    <td className={`py-2.5 px-2 text-center font-extrabold ${!sub.pass ? "text-red-600" : "text-[#8C671D]"}`} style={{ fontSize: 13 }}>{sub.grade || "—"}</td>
                                  </tr>
                                ))}
                                <tr style={{ background: "linear-gradient(90deg,#071527,#0B1E36,#132E52)", borderTop: "2px solid #C59B3F" }}>
                                  <td colSpan={2} className="py-2.5 px-3 text-right border-r border-white/15" style={{ fontSize: 9.5, fontWeight: 800, color: "#E4BF64", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                                    Grand Total / कुल प्राप्तांक
                                  </td>
                                  <td className="py-2.5 px-2 text-center font-bold text-white border-r border-white/15">{resultData.grandTotalMax}</td>
                                  <td colSpan={3} className="py-2.5 text-center border-r border-white/15" style={{ fontSize: 9, color: "rgba(255,255,255,0.4)" }}>— combined —</td>
                                  <td className="py-2.5 px-2 text-center font-mono font-extrabold border-r border-white/15" style={{ fontSize: 16, color: "#E4BF64" }}>{resultData.grandTotalObt}</td>
                                  <td className={`py-2.5 px-2 text-center font-extrabold text-[12px] ${resultData.status === "PASS" ? "text-[#E4BF64]" : resultData.status === "AWAITED" ? "text-amber-300" : "text-red-300"}`}>{resultData.status}</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                          {resultData.yearSummary && (
                            <div className="overflow-x-auto" style={{ borderTop: "1px solid #CBD5E1" }}>
                              <table className="w-full border-collapse text-center" style={{ fontSize: 11.5 }}>
                                <thead>
                                  <tr style={{ background: "#F0E9DC", color: "#0B1E36" }}>
                                    <th className="py-2 px-3 text-left border-r border-slate-200" style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>Year / वर्ष</th>
                                    {resultData.yearSummary.years.map((y) => (
                                      <th key={y.year} className="py-2 px-2 border-r border-slate-200" style={{ fontSize: 10.5 }}>{["", "Ist Year", "IInd Year", "IIIrd Year", "IVth Year"][y.year] || `Year ${y.year}`}</th>
                                    ))}
                                    <th className="py-2 px-2 font-extrabold" style={{ fontSize: 10.5 }}>Total</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  <tr style={{ borderTop: "1px solid #E2E8F0" }}>
                                    <td className="py-2 px-3 text-left font-bold border-r border-slate-200" style={{ color: "#64748b" }}>Max. Marks</td>
                                    {resultData.yearSummary.years.map((y) => (
                                      <td key={y.year} className="py-2 px-2 font-mono border-r border-slate-200" style={{ color: "#64748b", fontWeight: 600 }}>{y.max}</td>
                                    ))}
                                    <td className="py-2 px-2 font-mono font-bold" style={{ color: "#64748b" }}>{resultData.yearSummary.total_max}</td>
                                  </tr>
                                  <tr style={{ borderTop: "1px solid #E2E8F0" }}>
                                    <td className="py-2 px-3 text-left font-bold border-r border-slate-200" style={{ color: "#0B1E36" }}>Marks Obt.</td>
                                    {resultData.yearSummary.years.map((y) => (
                                      <td key={y.year} className="py-2 px-2 font-mono border-r border-slate-200" style={{ color: "#0B1E36", fontWeight: 700 }}>{y.obtained ?? "—"}</td>
                                    ))}
                                    <td className="py-2 px-2 font-mono font-extrabold" style={{ color: "#8C671D", fontSize: 13 }}>{resultData.yearSummary.total_obtained ?? "—"}</td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>

                        {/* ── 5. RESULT SUMMARY ── */}
                        <div className="grid grid-cols-3 gap-2.5">
                          {/* Total */}
                          <div style={{ border: "1.5px solid #C59B3F", borderRadius: 6, background: "linear-gradient(135deg,#FAF8F5,#F0E9DC)", padding: "10px 8px", textAlign: "center" }}>
                            <div style={{ fontSize: 8, color: "#8C671D", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Total Marks</div>
                            <div style={{ fontSize: 26, fontWeight: 900, color: "#0B1E36", fontFamily: "monospace", lineHeight: 1 }}>{resultData.grandTotalObt}</div>
                            <div style={{ fontSize: 9, color: "#64748b", marginTop: 3 }}>out of {resultData.grandTotalMax}</div>
                          </div>
                          {/* Percentage */}
                          <div style={{ border: "1.5px solid #C59B3F", borderRadius: 6, background: "linear-gradient(135deg,#FAF8F5,#F0E9DC)", padding: "10px 8px", textAlign: "center" }}>
                            <div style={{ fontSize: 8, color: "#8C671D", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Percentage</div>
                            <div style={{ fontSize: 26, fontWeight: 900, color: "#0B1E36", fontFamily: "monospace", lineHeight: 1 }}>{resultData.percentage}%</div>
                            <div style={{ fontSize: 9, color: "#8C671D", fontWeight: 700, marginTop: 3 }}>{resultData.division}</div>
                          </div>
                          {/* Result */}
                          <div style={{
                            border: `1.5px solid ${resultData.status === "PASS" ? "#C59B3F" : resultData.status === "AWAITED" ? "#f59e0b" : "#dc2626"}`,
                            borderRadius: 6,
                            background: resultData.status === "PASS" ? "linear-gradient(135deg,#FAF8F5,#F0E9DC)" : resultData.status === "AWAITED" ? "linear-gradient(135deg,#fffbeb,#fef3c7)" : "linear-gradient(135deg,#fef2f2,#fee2e2)",
                            padding: "10px 8px", textAlign: "center"
                          }}>
                            <div style={{ fontSize: 8, color: "#8C671D", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Final Result</div>
                            <div style={{ fontSize: 26, fontWeight: 900, lineHeight: 1, color: resultData.status === "PASS" ? "#0B1E36" : resultData.status === "AWAITED" ? "#b45309" : "#dc2626" }}>
                              {resultData.status === "PASS" ? "PASS" : resultData.status === "AWAITED" ? "AWAITED" : "FAIL"}
                            </div>
                            <div style={{ fontSize: 9, fontWeight: 700, marginTop: 3, color: resultData.status === "PASS" ? "#8C671D" : resultData.status === "AWAITED" ? "#b45309" : "#dc2626" }}>
                              {resultData.status === "PASS" ? "उत्तीर्ण" : resultData.status === "AWAITED" ? "प्रतीक्षित" : "अनुत्तीर्ण"}
                            </div>
                          </div>
                        </div>

                        {/* ── 6. GRADING SCALE ── */}
                        <div style={{ border: "1px solid #CBD5E1", borderRadius: 4, background: "#F8FAFC", padding: "7px 14px" }}>
                          <span style={{ fontSize: 8.5, fontWeight: 800, color: "#0B1E36", textTransform: "uppercase", letterSpacing: "0.12em", marginRight: 10 }}>Grading Scale:</span>
                          {[["A+", "90–100%"], ["A", "80–89%"], ["B+", "70–79%"], ["B", "60–69%"], ["C", "50–59%"], ["D", "40–49%"], ["F", "<40%"]].map(([g, r]) => (
                            <span key={g} style={{ marginRight: 10, fontSize: 10, color: "#475569" }}>
                              <strong style={{ color: g === "F" ? "#dc2626" : g === "D" ? "#b45309" : "#0B1E36", fontSize: 10.5 }}>{g}</strong> {r}
                            </span>
                          ))}
                          <span style={{ fontSize: 9, fontWeight: 700, color: "#0B1E36", marginLeft: 6, paddingLeft: 10, borderLeft: "1px solid #C59B3F" }}>✦ Min. Pass: 40%</span>
                        </div>

                        {/* ── 7. SIGNATURES + SEAL ── */}
                        <div style={{ border: "1px solid #C59B3F", borderRadius: 4, overflow: "hidden" }}>
                          {/* Top label bar */}
                          <div style={{ background: "linear-gradient(90deg,#0B1E36,#132E52)", padding: "5px 14px", display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={{ width: 3, height: 12, background: "#C59B3F", borderRadius: 2, flexShrink: 0, display: "inline-block" }}></span>
                            <span style={{ fontSize: 9.5, fontWeight: 800, color: "white", textTransform: "uppercase", letterSpacing: "0.15em" }}>Authorisation &amp; Verification</span>
                          </div>

                          <div style={{ background: "linear-gradient(180deg,#ffffff,#F8FAFC)", padding: "12px 28px 12px", display: "flex", alignItems: "center", justifyContent: "space-around", gap: 24 }}>

                            {/* Prepared By Sig (Left) */}
                            <div style={{ width: 160, maxWidth: "100%", textAlign: "center" }}>
                              <div style={{ height: 48, borderBottom: "1.5px solid #94a3b8", marginBottom: 6, marginLeft: 8, marginRight: 8, position: "relative", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                                <img
                                  src="/prepared_by.png"
                                  alt="Prepared By Signature"
                                  style={{ maxHeight: 40, maxWidth: 80, objectFit: "contain", marginBottom: 6, mixBlendMode: "multiply" }}
                                />
                                <div style={{ position: "absolute", bottom: -1, left: "50%", transform: "translateX(-50%)", width: 6, height: 6, borderRadius: "50%", background: "#C59B3F", marginBottom: -3 }}></div>
                              </div>
                              <div style={{ fontSize: 10, fontWeight: 800, color: "#0B1E36", letterSpacing: "0.03em" }}>Prepared By / तैयारकर्ता</div>
                              <div style={{ fontSize: 8.5, color: "#64748b", fontWeight: 600, marginTop: 1, lineHeight: 1.3 }}>Tabulation Section</div>
                            </div>

                            {/* Checked By Sig (Center) */}
                            <div style={{ width: 160, maxWidth: "100%", textAlign: "center" }}>
                              <div style={{ height: 48, borderBottom: "1.5px solid #94a3b8", marginBottom: 6, marginLeft: 8, marginRight: 8, position: "relative", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                                <img
                                  src="/checked_by.png"
                                  alt="Checked By Signature"
                                  style={{ maxHeight: 40, maxWidth: 80, objectFit: "contain", marginBottom: 6, mixBlendMode: "multiply" }}
                                />
                                <div style={{ position: "absolute", bottom: -1, left: "50%", transform: "translateX(-50%)", width: 6, height: 6, borderRadius: "50%", background: "#C59B3F", marginBottom: -3 }}></div>
                              </div>
                              <div style={{ fontSize: 10, fontWeight: 800, color: "#0B1E36", letterSpacing: "0.03em" }}>Checked By / जांचकर्ता</div>
                              <div style={{ fontSize: 8.5, color: "#64748b", fontWeight: 600, marginTop: 1, lineHeight: 1.3 }}>Examination Cell</div>
                            </div>

                            {/* Secretary Sig (Right) */}
                            <div style={{ width: 280, maxWidth: "100%", textAlign: "center" }}>
                              <div style={{ height: 48, borderBottom: "1.5px solid #94a3b8", marginBottom: 6, marginLeft: 8, marginRight: 8, position: "relative", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                                <img
                                  src="/Signature.png"
                                  alt="Secretary Signature"
                                  style={{ maxHeight: 40, maxWidth: 150, objectFit: "contain", marginBottom: 6, mixBlendMode: "multiply" }}
                                />
                                <div style={{ position: "absolute", bottom: -1, left: "50%", transform: "translateX(-50%)", width: 6, height: 6, borderRadius: "50%", background: "#C59B3F", marginBottom: -3 }}></div>
                              </div>
                              <div style={{ fontSize: 10, fontWeight: 800, color: "#0B1E36", letterSpacing: "0.03em" }}>Secretary / सचिव</div>
                              <div style={{ fontSize: 8.5, color: "#8C671D", fontWeight: 600, marginTop: 1, lineHeight: 1.3 }}>भारतीय आयुर्वेदा योग एवं प्राकृतिक चिकित्सा परिषद्</div>
                            </div>

                          </div>
                        </div>

                      </div>{/* /inner padding */}
                    </div>{/* /relative z-10 */}

                  </div>{/* /academic double border frame */}

      </div>
    </div>
  );
}
