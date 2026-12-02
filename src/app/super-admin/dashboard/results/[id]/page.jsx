"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Printer, RefreshCw, AlertTriangle } from "lucide-react";
import Marksheet, { MarksheetPrintStyles } from "@/components/results/Marksheet";
import { toMarksheetView } from "@/lib/marksheet-view";

export default function SingleResultPrintPage() {
  const { id } = useParams();
  const router = useRouter();
  const yearParam = useSearchParams().get("year");

  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true); setError("");
      try {
        const q = yearParam ? `?year=${encodeURIComponent(yearParam)}` : "";
        const res = await fetch(`/api/admin/results/${encodeURIComponent(id)}${q}`);
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok) setError(json.error || "Result not found");
        else setResult(json.data);
      } catch {
        if (!cancelled) setError("Network error.");
      }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [id, yearParam]);

  if (loading) return <div className="flex items-center justify-center py-20"><RefreshCw className="w-6 h-6 animate-spin text-[#C59B3F]" /></div>;

  if (error) return (
    <div className="space-y-4 max-w-3xl">
      <button onClick={() => router.back()} className="text-xs font-semibold text-[#5C8261] hover:text-[#0E3320]">Back</button>
      <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">{error}</div>
    </div>
  );

  const incomplete = result.final_result === "INCOMPLETE";

  return (
    <>
      <MarksheetPrintStyles />
      <div className="no-print flex items-center gap-3 flex-wrap mb-4 p-4">
        <button onClick={() => router.push("/super-admin/dashboard/exam-management?tab=results")}
          className="text-xs font-semibold text-[#5C8261] hover:text-[#0E3320]">
          Back to Results
        </button>
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${result.is_published ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
          {result.is_published ? "Published" : "Draft"}
        </span>
        <div className="flex-1" />
        <button onClick={() => window.print()} disabled={incomplete}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#0E3320] text-white text-sm font-bold disabled:opacity-50">
          <Printer className="w-4 h-4" /> Print / Download
        </button>
      </div>

      {incomplete && (
        <div className="no-print mx-4 mb-4 flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Is student ke marks abhi poore enter nahi hue hain, isliye marksheet print nahi ho sakti. Pehle &quot;Enter Marks&quot; se marks bhariye.
        </div>
      )}

      <div className="ms-print-section px-4 print:p-0">
        <Marksheet data={toMarksheetView(result)} />
      </div>
    </>
  );
}
