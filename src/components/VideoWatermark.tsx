"use client";

export function VideoWatermark({
  studentName,
  studentId,
}: {
  studentName?: string;
  studentId?: string | null;
}) {
  if (!studentName && !studentId) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden select-none">
      <div className="animate-watermark-float absolute rounded-lg bg-slate-950/45 px-3 py-1.5 text-xs font-bold tracking-wide text-white/75 backdrop-blur-[1px] border border-white/15 shadow-sm">
        {studentName || "Student"} • ID: {studentId || "------"}
      </div>
    </div>
  );
}
