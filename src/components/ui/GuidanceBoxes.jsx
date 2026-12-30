const GUIDANCE_BOXES = [
  { title: "Student Career Counseling", desc: "BAMS (AM), BEMS, DNYS & All Yoga Courses" },
  { title: "Institutional Affiliation", desc: "New college affiliation, inspection & recognition norms" },
  { title: "Curriculum & Exam Standards", desc: "Standardized clinical training & board certifications" },
];

/** Three guidance boxes, designed for dark green photo sections. */
export default function GuidanceBoxes({ className = "" }) {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 text-center font-sans ${className}`}>
      {GUIDANCE_BOXES.map((box) => (
        <div key={box.title} className="rounded-2xl bg-white/10 backdrop-blur-sm border border-[#C59B3F]/40 px-5 py-4">
          <h3 className="text-base sm:text-lg font-bold text-[#E4BF64]">{box.title}</h3>
          <p className="mt-1 text-sm text-[#E3EBE3] leading-relaxed">{box.desc}</p>
        </div>
      ))}
    </div>
  );
}
