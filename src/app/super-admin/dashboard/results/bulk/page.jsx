"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { withoutRetiredCourses } from "@/lib/retired-courses";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Printer, RefreshCw, AlertTriangle, CheckCircle2,
  Hash, Users, XCircle, Eye,
} from "lucide-react";
import Marksheet, { MarksheetPrintStyles } from "@/components/results/Marksheet";
import { toMarksheetView } from "@/lib/marksheet-view";

function BulkResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const exam_session_id = searchParams.get("exam_session_id");
  const course_param = (searchParams.get("course_name") || "").trim();
  const year_param = searchParams.get("year") || "";

  const [sessions, setSessions]     = useState([]);
  const [selSession, setSelSession] = useState(exam_session_id || "");
  const [selCourse, setSelCourse]   = useState(course_param);
  const [selYear, setSelYear]       = useState(year_param);
  const [publishFilter, setPublishFilter] = useState("all"); // all | published | unpublished
  const [courses, setCourses]       = useState([]);
  const [loading, setLoading]       = useState(false);
  const [results, setResults]       = useState([]);
  const [skipped, setSkipped]       = useState([]);
  const [error, setError]           = useState("");
  const [printMode, setPrintMode]   = useState(false);

  useEffect(() => {
    fetch("/api/admin/exam-sessions").then(r => r.json()).then(j => setSessions(j.data || [])).catch(() => {});
    fetch("/api/admin/courses").then(r => r.json()).then(j => setCourses(withoutRetiredCourses(j.data).map(c => (c.course_name || "").trim()).filter(Boolean))).catch(() => {});
  }, []);

  useEffect(() => {
    if (exam_session_id && exam_session_id !== selSession) setSelSession(exam_session_id);
  }, [exam_session_id]);

  const load = async (sessionId) => {
    if (!sessionId) return;
    setLoading(true); setError(""); setResults([]); setSkipped([]);
    try {
      const qs = new URLSearchParams({ exam_session_id: sessionId });
      if (selCourse) qs.set("course_name", selCourse);
      if (selYear) qs.set("year", selYear);
      const res = await fetch(`/api/admin/results/bulk?${qs.toString()}`);
      const json = await res.json();
      if (!res.ok) setError(json.error || "Failed to load");
      else { setResults(json.results || []); setSkipped(json.skipped || []); }
    } catch { setError("Network error"); }
    setLoading(false);
  };

  useEffect(() => { if (selSession) load(selSession); }, [selSession, selCourse, selYear]);

  const visible = useMemo(() => results.filter(r => {
    if (publishFilter === "published") return r.is_published;
    if (publishFilter === "unpublished") return !r.is_published;
    return true;
  }), [results, publishFilter]);

  const publishedCount = useMemo(() => results.filter(r => r.is_published).length, [results]);

  if (printMode) return (
    <>
      <MarksheetPrintStyles />
      <div className="no-print flex items-center gap-3 mb-4 p-4">
        <button onClick={() => setPrintMode(false)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C8261] hover:text-[#0E3320]">
          Back to Preview
        </button>
        <div className="flex-1" />
        <button onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#0E3320] text-white text-sm font-bold">
          <Printer className="w-4 h-4" /> Print All ({visible.length})
        </button>
      </div>
      <div className="ms-print-section space-y-6 print:space-y-0 px-4 print:p-0">
        {visible.map((r, i) => (
          <Marksheet key={r.id || i} data={toMarksheetView(r)} />
        ))}
      </div>
    </>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={() => router.push("/super-admin/dashboard/exam-management?tab=results")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C8261] hover:text-[#0E3320]">
          Exam Management
        </button>
        <div className="flex-1" />
        {visible.length > 0 && (
          <button onClick={() => setPrintMode(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E3320] hover:bg-[#15482D] text-white text-sm font-bold">
            <Printer className="w-4 h-4" /> Print All ({visible.length})
          </button>
        )}
      </div>

      <div>
        <h2 className="text-lg font-bold text-[#0E3320]">Bulk Results / Marksheets</h2>
        <p className="text-xs text-[#5C8261] mt-0.5">Print or save as PDF the marksheets of all students in a session in one go (one marksheet per A4 page)</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#DDD1BE] p-4 flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-[10px] font-bold text-[#5C8261] uppercase mb-1">Select Exam Session</label>
          <select value={selSession} onChange={e => setSelSession(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#DDD1BE] bg-[#FAF8F5] text-sm text-[#0E3320] focus:outline-none focus:ring-2 focus:ring-[#C59B3F] min-w-[260px]">
            <option value="">— Select Session —</option>
            {sessions.map(s => (
              <option key={s.id} value={s.id}>{s.session_label || s.session_name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-[#5C8261] uppercase mb-1">Course</label>
          <select value={selCourse} onChange={e => setSelCourse(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#DDD1BE] bg-[#FAF8F5] text-sm text-[#0E3320] focus:outline-none focus:ring-2 focus:ring-[#C59B3F] min-w-[220px] max-w-full">
            <option value="">All Courses</option>
            {courses.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-[#5C8261] uppercase mb-1">Year</label>
          <select value={selYear} onChange={e => setSelYear(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#DDD1BE] bg-[#FAF8F5] text-sm text-[#0E3320] focus:outline-none focus:ring-2 focus:ring-[#C59B3F]">
            <option value="">All Years</option>
            <option value="1">1st Year</option>
            <option value="2">2nd Year</option>
            <option value="3">3rd Year</option>
            <option value="4">4th Year</option>
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-[#5C8261] uppercase mb-1">Publish Status</label>
          <select value={publishFilter} onChange={e => setPublishFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#DDD1BE] bg-[#FAF8F5] text-sm text-[#0E3320] focus:outline-none focus:ring-2 focus:ring-[#C59B3F]">
            <option value="all">All</option>
            <option value="published">Published only</option>
            <option value="unpublished">Not published yet</option>
          </select>
        </div>
        <button onClick={() => load(selSession)} disabled={!selSession || loading}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F2EDE4] text-[#0E3320] text-sm font-bold hover:bg-[#DDD1BE] disabled:opacity-50">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" />{error}
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center py-16">
          <RefreshCw className="w-6 h-6 animate-spin text-[#C59B3F]" />
        </div>
      )}

      {!loading && selSession && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white rounded-xl border border-[#DDD1BE] p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0"><CheckCircle2 className="w-5 h-5 text-emerald-600" /></div>
              <div><p className="text-xs text-[#5C8261]">Ready</p><p className="font-bold text-[#0E3320] text-lg">{results.length}</p></div>
            </div>
            <div className="bg-white rounded-xl border border-[#DDD1BE] p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-sky-100 flex items-center justify-center shrink-0"><Eye className="w-5 h-5 text-sky-600" /></div>
              <div><p className="text-xs text-[#5C8261]">Published</p><p className="font-bold text-[#0E3320] text-lg">{publishedCount}</p></div>
            </div>
            <div className="bg-white rounded-xl border border-[#DDD1BE] p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center shrink-0"><XCircle className="w-5 h-5 text-red-500" /></div>
              <div><p className="text-xs text-[#5C8261]">Skipped</p><p className="font-bold text-[#0E3320] text-lg">{skipped.length}</p></div>
            </div>
            <div className="bg-white rounded-xl border border-[#DDD1BE] p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#F2EDE4] flex items-center justify-center shrink-0"><Users className="w-5 h-5 text-[#C59B3F]" /></div>
              <div><p className="text-xs text-[#5C8261]">Total</p><p className="font-bold text-[#0E3320] text-lg">{results.length + skipped.length}</p></div>
            </div>
          </div>

          {/* Ready list */}
          {visible.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#DDD1BE] overflow-hidden">
              <div className="bg-[#F2EDE4] px-4 py-2.5 border-b border-[#DDD1BE] flex items-center justify-between">
                <p className="text-xs font-bold text-[#0E3320] uppercase">Ready to Print — {visible.length} Students</p>
                <button onClick={() => setPrintMode(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E3320] text-white text-xs font-bold hover:bg-[#15482D]">
                  <Printer className="w-3.5 h-3.5" /> Print All
                </button>
              </div>
              <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-xs">
                <thead className="border-b border-[#DDD1BE] bg-[#FAF8F5]">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-bold text-[#0E3320] uppercase">Roll No.</th>
                    <th className="px-4 py-2.5 text-left font-bold text-[#0E3320] uppercase">Name</th>
                    <th className="px-4 py-2.5 text-left font-bold text-[#0E3320] uppercase">Course</th>
                    <th className="px-4 py-2.5 text-center font-bold text-[#0E3320] uppercase">Result</th>
                    <th className="px-4 py-2.5 text-center font-bold text-[#0E3320] uppercase">Status</th>
                    <th className="px-4 py-2.5 text-right font-bold text-[#0E3320] uppercase">View</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2EDE4]">
                  {visible.map((r, i) => (
                    <tr key={r.id || i} className="hover:bg-[#FAF8F5]">
                      <td className="px-4 py-2.5 font-bold text-[#C59B3F]">{r.roll_no}</td>
                      <td className="px-4 py-2.5 font-semibold text-[#0E3320]">{r.candidate_name}</td>
                      <td className="px-4 py-2.5 text-[#5C8261]">{r.course}</td>
                      <td className="px-4 py-2.5 text-center">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${r.final_result === "PASS" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>{r.final_result}</span>
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        {r.is_published
                          ? <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full"><CheckCircle2 className="w-3 h-3" />Published</span>
                          : <span className="text-[10px] font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">Draft</span>}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <a href={`/super-admin/dashboard/results/${r.id}?year=${r.student_year}`} target="_blank" rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F2EDE4] text-[#0E3320] text-[10px] font-bold hover:bg-[#DDD1BE]">
                          <Eye className="w-3 h-3" /> View
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            </div>
          )}

          {/* Skipped list */}
          {skipped.length > 0 && (
            <div className="bg-white rounded-2xl border border-red-200 overflow-hidden">
              <div className="bg-red-50 px-4 py-2.5 border-b border-red-200">
                <p className="text-xs font-bold text-red-700 uppercase">Skipped — {skipped.length} Students (Result Not Ready)</p>
              </div>
              <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-xs">
                <thead className="border-b border-red-100 bg-red-50/50">
                  <tr>
                    <th className="px-4 py-2 text-left font-bold text-red-700 uppercase">Roll No.</th>
                    <th className="px-4 py-2 text-left font-bold text-red-700 uppercase">Name</th>
                    <th className="px-4 py-2 text-left font-bold text-red-700 uppercase">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-red-100">
                  {skipped.map((s, i) => (
                    <tr key={s.id || i}>
                      <td className="px-4 py-2.5 font-bold text-[#9B8265]">{s.roll_no || "—"}</td>
                      <td className="px-4 py-2.5 text-[#0E3320]">{s.candidate_name}</td>
                      <td className="px-4 py-2.5 text-red-600">{s.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            </div>
          )}

          {visible.length === 0 && skipped.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl border border-[#DDD1BE]">
              <Hash className="w-10 h-10 mx-auto text-[#DDD1BE] mb-2" />
              <p className="font-semibold text-[#5C8261] text-sm">No results found</p>
              <p className="text-xs text-[#9B8265] mt-1 px-4">Is session{selCourse ? ` aur "${selCourse}"` : ""}{selYear ? ` (Year ${selYear})` : ""} ke liye koi student nahi mila. Check karo: student approved hai, uska roll number allot hua hai, aur marks enter ho chuke hain.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function BulkResultPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center py-20"><RefreshCw className="w-6 h-6 animate-spin text-[#C59B3F]" /></div>}>
      <BulkResultContent />
    </Suspense>
  );
}
