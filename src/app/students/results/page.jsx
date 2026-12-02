"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Award,
  Search,
  Printer,
  CheckCircle2,
  Calendar,
  Building2,
  User,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  FileCheck,
  AlertCircle,
  Mail,
  KeyRound,
  Send,
  RefreshCw,
} from "lucide-react";
import TopBar from "@/components/layout/TopBar";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ConsultationModal from "@/components/ui/ConsultationModal";
import Marksheet, { MarksheetPrintStyles } from "@/components/results/Marksheet";

function getGrade(pct) {
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 40) return "D";
  return "F";
}
function fmtDate(d) {
  if (!d) return "—";
  const p = d.split("-");
  if (p.length === 3 && p[0].length === 4) return `${p[2]}-${p[1]}-${p[0]}`;
  return d;
}

const DEMO_RESULT = {
  name: "Priya Sharma",
  fatherName: "Ramesh Kumar Sharma",
  motherName: "Sunita Devi Sharma",
  dob: "15-08-2001",
  rollNo: "BA2025-DEMO-01",
  enrolmentNo: "BAYP-ENR-2023-0042",
  institute: "Gyan Prabhat Institute of Paramedical Science",
  instituteCode: "BA-AFF-04",
  city: "Jaunpur, Uttar Pradesh",
  course: "Diploma in Naturopathy & Yogic Sciences (D.N.Y.S.)",
  session: "Annual Examination 2024–25",
  photoUrl: "/images/testimonials/priya-patel.jpg",
  subjects: [
    { code: "DNYS-101", name: "Anatomy & Physiology", thMax: 80, thObt: 67, prMax: 20, prObt: 17, caObt: 5, totalMax: 100, totalObt: 84, grade: "A", pass: true },
    { code: "DNYS-102", name: "Naturopathy Principles & Theory", thMax: 80, thObt: 72, prMax: 20, prObt: 18, caObt: 8, totalMax: 100, totalObt: 90, grade: "A", pass: true },
    { code: "DNYS-103", name: "Yoga Therapy & Practice", thMax: 70, thObt: 61, prMax: 30, prObt: 26, caObt: 9, totalMax: 100, totalObt: 87, grade: "B+", pass: true },
    { code: "DNYS-104", name: "Hydrotherapy & Mud Therapy", thMax: 80, thObt: 58, prMax: 20, prObt: 16, caObt: 7, totalMax: 100, totalObt: 74, grade: "B+", pass: true },
    { code: "DNYS-105", name: "Diet & Nutrition Science", thMax: 80, thObt: 70, prMax: 20, prObt: 19, caObt: 8, totalMax: 100, totalObt: 89, grade: "A", pass: true },
    { code: "DNYS-106", name: "Panchakarma & Detox Therapy", thMax: 60, thObt: 50, prMax: 40, prObt: 34, caObt: 10, totalMax: 100, totalObt: 84, grade: "A", pass: true },
  ],
  grandTotalMax: 600,
  grandTotalObt: 508,
  percentage: "84.67",
  division: "FIRST DIVISION",
  status: "PASS",
};

export default function StudentResultsPage() {
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const [rollNo, setRollNo] = useState("");
  const [dob, setDob] = useState("");
  const [resultData, setResultData] = useState(null);
  const [searched, setSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [isDemo, setIsDemo] = useState(false);

  // OTP-based search
  const [searchMode, setSearchMode] = useState("roll_no");
  const [otpEmail, setOtpEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpStep, setOtpStep] = useState("email");
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [otpTimer, setOtpTimer] = useState(0);

  const handleSendOtp = async () => {
    if (!otpEmail.trim() || !/\S+@\S+\.\S+/.test(otpEmail)) { setOtpError("Please enter a valid email address."); return; }
    setOtpLoading(true); setOtpError("");
    try {
      const res = await fetch("/api/public/otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "send", email: otpEmail.trim() }) });
      const json = await res.json();
      if (!res.ok) { setOtpError(json.error || "Failed to send OTP."); }
      else { setOtpStep("otp"); setOtpTimer(60); const iv = setInterval(() => setOtpTimer(t => { if (t <= 1) { clearInterval(iv); return 0; } return t - 1; }), 1000); }
    } catch { setOtpError("Network error."); }
    setOtpLoading(false);
  };

  const handleVerifyOtp = async () => {
    if (!otpCode.trim()) { setOtpError("Please enter the OTP."); return; }
    setOtpLoading(true); setOtpError("");
    try {
      const res = await fetch("/api/public/otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "verify", email: otpEmail.trim(), otp: otpCode.trim() }) });
      const json = await res.json();
      if (!res.ok) { setOtpError(json.error || "Incorrect OTP."); setOtpLoading(false); return; }
      // OTP verified — fetch result by email using the existing handleSearch shape
      setIsLoading(true); setApiError(""); setResultData(null); setSearched(true);
      const rRes = await fetch(`/api/public/result?${new URLSearchParams({ email: otpEmail.trim() })}`);
      const rJson = await rRes.json();
      if (!rRes.ok) { setApiError(rJson.error || "No result found."); setIsLoading(false); setOtpLoading(false); return; }
      // Map to display shape (same mapping as handleSearch)
      const s = rJson.student; const summary = rJson.summary;
      const pct = parseFloat(summary.percentage);
      let division = "—";
      if (summary.result === "PASS") {
        if (pct >= 75) division = "FIRST DIVISION (WITH DISTINCTION)";
        else if (pct >= 60) division = "FIRST DIVISION";
        else if (pct >= 48) division = "SECOND DIVISION";
        else division = "THIRD DIVISION";
      } else if (summary.result === "AWAITED") {
        division = "RESULT AWAITED";
      } else {
        division = "FAILED";
      }
      setResultData({
        name: s.candidate_name,
        fatherName: s.father_name,
        motherName: s.mother_name,
        dob: s.dob ? fmtDate(s.dob) : "—",
        rollNo: s.roll_no,
        enrolmentNo: s.enrollment_no,
        institute: s.college || "—",
        instituteCode: s.college_code || "",
        city: s.college_city || "",
        course: s.course || "—",
        session: s.session_label || "Annual Examination", examYear: s.exam_year_label || "",
        photoUrl: s.photo_url,
        subjects: rJson.subjects.map(sub => {
          const tot = sub.total ?? sub.total_marks ?? 0;
          const max = sub.max_total ?? ((sub.theory_max || 0) + (sub.practical_max || 0) + (sub.ca_max || 0));
          return {
            code: sub.subject_code,
            name: sub.subject_name,
            thMax: sub.theory_max,
            thObt: sub.theory_marks,
            prMax: sub.practical_max,
            prObt: sub.practical_marks,
            caObt: sub.ca_marks ?? null,
            totalMax: max,
            totalObt: tot,
            grade: sub.grade || (max > 0 ? getGrade(Math.round((tot / max) * 100)) : "—"),
            pass: sub.pass,
          };
        }),
        yearSummary: rJson.year_summary || null,
        grandTotalMax: summary.grand_max,
        grandTotalObt: summary.grand_total,
        percentage: summary.percentage,
        division,
        status: summary.result,
      });
      setIsLoading(false);
    } catch { setOtpError("Network error."); }
    setOtpLoading(false);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    const cleanRoll = rollNo.trim();
    if (!cleanRoll || !dob) return;

    setIsLoading(true);
    setSearched(true);
    setResultData(null);
    setApiError("");

    try {
      const params = new URLSearchParams({ roll_no: cleanRoll, dob });
      const res = await fetch(`/api/public/result?${params}`);
      const data = await res.json();
      if (!res.ok) {
        setApiError(data.error || "No result found.");
      } else {
        // Map API response to the shape the marksheet UI expects
        const s = data.student;
        const summary = data.summary;
        const pct = parseFloat(summary.percentage);
        let division = "—";
        if (summary.result === "PASS") {
          if (pct >= 75) division = "FIRST DIVISION (WITH DISTINCTION)";
          else if (pct >= 60) division = "FIRST DIVISION";
          else if (pct >= 48) division = "SECOND DIVISION";
          else division = "THIRD DIVISION";
        } else if (summary.result === "AWAITED") {
          division = "RESULT AWAITED";
        } else {
          division = "FAILED";
        }
        setResultData({
          name: s.candidate_name,
          fatherName: s.father_name,
          motherName: s.mother_name,
          dob: s.dob ? fmtDate(s.dob) : "—",
          rollNo: s.roll_no,
          enrolmentNo: s.enrollment_no,
          institute: s.college || "—",
          instituteCode: s.college_code || "",
          city: s.college_city || "",
          course: s.course || "—",
          session: s.session_label || "Annual Examination", examYear: s.exam_year_label || "",
          photoUrl: s.photo_url,
          subjects: data.subjects.map((sub) => {
            const tot = sub.total ?? sub.total_marks ?? 0;
            const max = sub.max_total ?? ((sub.theory_max || 0) + (sub.practical_max || 0) + (sub.ca_max || 0));
            return {
              code: sub.subject_code,
              name: sub.subject_name,
              thMax: sub.theory_max,
              thObt: sub.theory_marks,
              prMax: sub.practical_max,
              prObt: sub.practical_marks,
              caObt: sub.ca_marks ?? null,
              totalMax: max,
              totalObt: tot,
              grade: sub.grade || (max > 0 ? getGrade(Math.round((tot / max) * 100)) : "—"),
              pass: sub.pass,
            };
          }),
          yearSummary: data.year_summary || null,
          grandTotalMax: summary.grand_max,
          grandTotalObt: summary.grand_total,
          percentage: summary.percentage,
          division,
          status: summary.result,
        });
      }
    } catch {
      setApiError("Network error. Please try again.");
    }
    setIsLoading(false);
  };

  const handleLoadDemo = () => {
    setResultData(DEMO_RESULT);
    setSearched(true);
    setApiError("");
    setIsDemo(true);
  };

  const handleReset = () => {
    setResultData(null);
    setSearched(false);
    setRollNo("");
    setDob("");
    setIsDemo(false);
    setOtpStep("email"); setOtpCode(""); setOtpError("");
  };

  const handlePrint = () => {
    window.print();
  };


  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[#0E3320] font-sans selection:bg-[#C59B3F] selection:text-white">
      {/* 1. Header Navigation */}
      <TopBar />
      <Navbar onOpenConsultation={() => setIsConsultationOpen(true)} />

      {/* 2. Hero Section: Clean 3-Row Layout */}
      <section className="relative bg-[#071F13] text-white py-16 md:py-20 px-4 md:px-8 overflow-hidden print:hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/hero/hero-meditation.jpg"
            alt="Examination Results"
            className="w-full h-full object-cover opacity-60 object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071F13] via-[#0E3320]/65 to-[#071F13]/70"></div>
        </div>

        <div className="max-w-6xl mx-auto relative z-10 text-center space-y-4">
          {/* Row 1: Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-2 text-xs sm:text-sm text-[#C59B3F] font-semibold tracking-wider uppercase">
            <Link href="/" className="hover:underline hover:text-white transition-colors">Home</Link>
            <span className="text-[#8C671D]">/</span>
            <span className="text-[#C59B3F]">Students</span>
            <span className="text-[#8C671D]">/</span>
            <span className="text-white">Results</span>
          </nav>

          {/* Row 2: Vedic Tag Pill Badge */}
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-[#C59B3F]/40 text-[#E4BF64] text-xs sm:text-sm font-semibold shadow-sm">
              
              <span>भारतीय आयुर्वेदा योग एवं प्राकृतिक चिकित्सा परिषद् • वार्षिक एवं सत्रीय परीक्षा परिणाम</span>
            </div>
          </div>

          {/* Row 3: Main Title */}
          <div className="space-y-2 pt-1">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-devanagari font-extrabold text-white leading-tight">
              परीक्षा परिणाम एवं अंकतालिका
            </h1>
            <div className="font-sans text-xl sm:text-2xl lg:text-3xl text-[#C59B3F] font-bold">
              Annual & Semester Examination Results
            </div>
          </div>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#CBD8CB] leading-relaxed">
            Enter your Roll Number to instantly search, view, and print your verified Bhartiya Ayurveda Yoga Evam Prakritik Chikitsa Parishad Marksheet.
          </p>
        </div>
      </section>

      {/* 3. Search Bar Form */}
      <section className="max-w-5xl mx-auto px-3 sm:px-6 md:px-8 -mt-6 relative z-20 print:hidden">
        <div className="bg-white rounded-2xl shadow-xl border border-[#EBE2D4] p-4 sm:p-8">
          {/* Mode tabs */}
          <div className="flex rounded-xl overflow-hidden border border-[#DDD1BE] mb-5">
            <button type="button" onClick={() => { setSearchMode("roll_no"); setApiError(""); setOtpError(""); }}
              className={`flex-1 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${searchMode === "roll_no" ? "bg-[#0E3320] text-white" : "bg-[#FAF8F5] text-[#5C8261] hover:bg-[#EAE2D3]"}`}>
              <Search className="w-3.5 h-3.5" /> Roll No. / DOB
            </button>
            <button type="button" onClick={() => { setSearchMode("email"); setApiError(""); }}
              className={`flex-1 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${searchMode === "email" ? "bg-[#0E3320] text-white" : "bg-[#FAF8F5] text-[#5C8261] hover:bg-[#EAE2D3]"}`}>
              <Mail className="w-3.5 h-3.5" /> Email OTP
            </button>
          </div>

          {/* Email OTP mode */}
          {searchMode === "email" && (
            <div className="space-y-4">
              {otpStep === "email" ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-[#1A452E] uppercase tracking-wider mb-2">Registered Email Address <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A583A] pointer-events-none" />
                      <input type="email" value={otpEmail} onChange={e => { setOtpEmail(e.target.value); setOtpError(""); }}
                        onKeyDown={e => e.key === "Enter" && handleSendOtp()}
                        placeholder="your@email.com"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D5C7B5] bg-[#FAF8F5] text-sm text-[#0E3320] focus:outline-none focus:ring-2 focus:ring-[#C59B3F] focus:bg-white transition-all" />
                    </div>
                  </div>
                  {otpError && <p className="text-xs text-red-600 font-semibold">{otpError}</p>}
                  <button type="button" onClick={handleSendOtp} disabled={otpLoading}
                    className="w-full py-3 bg-[#0E3320] hover:bg-[#15482D] text-white rounded-full font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60 transition-colors">
                    {otpLoading ? <><RefreshCw className="w-4 h-4 animate-spin" />Sending…</> : <><Send className="w-4 h-4 text-[#C59B3F]" />Send OTP to Email</>}
                  </button>
                </>
              ) : (
                <>
                  <p className="text-xs text-[#5C8261] text-center">OTP sent to <span className="font-bold text-[#0E3320]">{otpEmail}</span></p>
                  <div>
                    <label className="block text-xs font-bold text-[#1A452E] uppercase tracking-wider mb-2">Enter 6-digit OTP <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A583A] pointer-events-none" />
                      <input type="text" inputMode="numeric" maxLength={6} value={otpCode} onChange={e => { setOtpCode(e.target.value.replace(/\D/g, "")); setOtpError(""); }}
                        onKeyDown={e => e.key === "Enter" && handleVerifyOtp()}
                        placeholder="_ _ _ _ _ _"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D5C7B5] bg-[#FAF8F5] text-sm text-[#0E3320] focus:outline-none focus:ring-2 focus:ring-[#C59B3F] tracking-widest text-center font-bold transition-all" />
                    </div>
                  </div>
                  {apiError && <p className="text-xs text-red-600 font-semibold">{apiError}</p>}
                  {otpError && <p className="text-xs text-red-600 font-semibold">{otpError}</p>}
                  <button type="button" onClick={handleVerifyOtp} disabled={otpLoading || isLoading}
                    className="w-full py-3 bg-[#0E3320] hover:bg-[#15482D] text-white rounded-full font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60 transition-colors">
                    {(otpLoading || isLoading) ? <><RefreshCw className="w-4 h-4 animate-spin" />Verifying…</> : <><CheckCircle2 className="w-4 h-4 text-[#C59B3F]" />Verify & Get Result</>}
                  </button>
                  <div className="text-center">
                    {otpTimer > 0 ? <p className="text-xs text-[#9B8265]">Resend in {otpTimer}s</p>
                      : <button type="button" onClick={() => { setOtpStep("email"); setOtpCode(""); setOtpError(""); }} className="text-xs text-[#0E3320] underline font-semibold">Change email / Resend OTP</button>}
                  </div>
                </>
              )}
            </div>
          )}

          {searchMode === "roll_no" && <form onSubmit={handleSearch} className="space-y-4 sm:space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1A452E] uppercase tracking-wider mb-2">
                  Roll Number *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. BA2025-0101"
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D5C7B5] bg-[#FAF8F5] text-sm text-[#0E3320] focus:outline-none focus:ring-2 focus:ring-[#C59B3F]"
                  />
                  <Search className="w-4 h-4 text-[#7A583A] absolute left-3.5 top-3.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A452E] uppercase tracking-wider mb-2">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  required
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#D5C7B5] bg-[#FAF8F5] text-sm text-[#0E3320] focus:outline-none focus:ring-2 focus:ring-[#C59B3F]"
                />
              </div>
            </div>

            {apiError && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{apiError}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-[#EBE2D4]">
              <button
                type="button"
                onClick={handleLoadDemo}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border-2 border-dashed border-[#C59B3F] text-[#8C671D] hover:bg-[#C59B3F]/10 font-semibold text-xs sm:text-sm transition-all"
              >
                <Sparkles className="w-4 h-4" />
                Try Demo Result (Preview Template)
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full bg-[#0E3320] hover:bg-[#071F13] text-[#E4BF64] font-semibold text-sm shadow-md transition-all group disabled:opacity-70"
              >
                {isLoading ? (
                  <><div className="w-4 h-4 border-2 border-[#E4BF64]/30 border-t-[#E4BF64] rounded-full animate-spin" /><span>Searching...</span></>
                ) : (
                  <><span>Search Result</span></>
                )}
              </button>
            </div>
          </form>}
        </div>
      </section>

      <MarksheetPrintStyles />

      {/* 4. Result Marksheet Display */}
      <section className="ms-print-section max-w-5xl mx-auto px-3 sm:px-6 md:px-8 py-8 sm:py-12 md:py-16">
        {resultData ? (
          <>
            {isDemo && (
              <div className="mb-4 flex items-center gap-3 px-4 py-3 rounded-2xl bg-amber-50 border-2 border-dashed border-[#C89324] text-[#8C5914] print:hidden">
                <Sparkles className="w-5 h-5 shrink-0 text-[#C89324]" />
                <div className="flex-1 text-xs sm:text-sm">
                  <span className="font-bold">Demo Preview Mode</span> — This is sample data to preview the marksheet template. Real student results require a valid Roll Number &amp; Date of Birth.
                </div>
                <button onClick={handleReset} className="shrink-0 px-3 py-1.5 rounded-full bg-[#7A4B0E] text-[#FFFDF5] text-xs font-semibold hover:bg-[#5C3608] transition-colors">
                  Close Demo
                </button>
              </div>
            )}
            {/* ── TOP ACTION BAR ── */}
            <div className="no-print mb-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 max-w-[860px] mx-auto">
              <button onClick={handlePrint}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#0B1E36] text-[#E4BF64] hover:bg-[#071527] font-semibold text-sm transition-colors shadow-lg">
                <Printer className="w-4 h-4" />
                Print / Download Marksheet
              </button>
              <button onClick={handleReset}
                className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-[#0B1E36]/30 text-[#0B1E36] hover:bg-[#F0F4F8] text-xs sm:text-sm font-semibold transition-colors">
                Search Another Result
              </button>
            </div>

            <Marksheet data={resultData} />
          </>
        ) : searched && !isLoading ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-[#EBE2D4] space-y-3">
            <AlertCircle className="w-10 h-10 text-amber-600 mx-auto" />
            <h3 className="font-bold text-lg text-[#0E3320]">No Result Record Found</h3>
            <p className="text-sm text-[#666]">
              {apiError || "Please double-check your Roll Number and Date of Birth."}
            </p>
          </div>
        ) : isLoading ? (
          <div className="bg-white rounded-2xl p-16 text-center border border-[#EBE2D4]">
            <div className="w-10 h-10 border-4 border-[#0E3320]/20 border-t-[#0E3320] rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-[#5C8261]">Searching result records...</p>
          </div>
        ) : (
          <div className="bg-white/60 border-2 border-dashed border-[#D5C7B5] rounded-2xl p-12 text-center space-y-3">
            <GraduationCap className="w-12 h-12 text-[#C59B3F] mx-auto opacity-75" />
            <h3 className="font-serif font-bold text-xl text-[#0E3320]">
              Enter Your Roll Number &amp; Date of Birth to View Marksheet
            </h3>
            <p className="text-xs sm:text-sm text-[#7A583A] max-w-md mx-auto">
              Official results are published after result declaration. Both fields are required for security.
            </p>
          </div>
        )}
      </section>

      {/* 5. Footer */}
      <Footer />

      {/* Consultation Modal */}
      <ConsultationModal
        isOpen={isConsultationOpen}
        onClose={() => setIsConsultationOpen(false)}
      />
    </main>
  );
}
