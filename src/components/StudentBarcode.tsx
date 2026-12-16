"use client";

// Deterministic Code-39 style SVG Barcode renderer for Student IDs (e.g., TGL264482)
const CODE39_MAP: Record<string, string> = {
  "0": "nnnwwnwnn",
  "1": "wnnwnnnnw",
  "2": "nnwwnnnnw",
  "3": "wnwwnnnnn",
  "4": "nnnwwnnnw",
  "5": "wnnwwnnnn",
  "6": "nnwwwnnnn",
  "7": "nnnwnnwnw",
  "8": "wnnwnnwnn",
  "9": "nnwwnnwnn",
  A: "wnnnnwnnw",
  B: "nnwnnwnnw",
  C: "wnwnnwnnn",
  D: "nnnnwwnnw",
  E: "wnnnwwnnn",
  F: "nnwnwwnnn",
  G: "nnnnnwwnw",
  H: "wnnnnwwnn",
  I: "nnwnnwwnn",
  J: "nnnnwwwnn",
  K: "wnnnnnnww",
  L: "nnwnnnnww",
  M: "wnwnnnnwn",
  N: "nnnnwnnww",
  O: "wnnnwnnwn",
  P: "nnwnwnnwn",
  Q: "nnnnnnwww",
  R: "wnnnnnwwn",
  S: "nnwnnnwwn",
  T: "nnnnwnwwn",
  U: "wwnnnnnnw",
  V: "nwwnnnnnw",
  W: "wwwnnnnnn",
  X: "nwnnwnnnw",
  Y: "wwnnwnnnn",
  Z: "nwwnwnnnn",
  "-": "nwnnnnwnw",
  "*": "nwnnwnwnn",
};

export function StudentBarcode({ studentId }: { studentId: string }) {
  const value = `*${studentId.toUpperCase()}*`;
  const bars: Array<{ x: number; w: number; isBar: boolean }> = [];
  let cursor = 4;

  for (const ch of value) {
    const pattern = CODE39_MAP[ch] || CODE39_MAP["0"];
    for (let i = 0; i < pattern.length; i++) {
      const width = pattern[i] === "w" ? 3.2 : 1.4;
      bars.push({ x: cursor, w: width, isBar: i % 2 === 0 });
      cursor += width;
    }
    // inter-character narrow gap
    cursor += 1.6;
  }

  const totalWidth = Math.ceil(cursor + 4);

  return (
    <div className="inline-flex flex-col items-center rounded-xl border border-blue-200 bg-white px-4 py-3 shadow-sm">
      <svg
        viewBox={`0 0 ${totalWidth} 44`}
        className="h-11 w-full max-w-[240px]"
        role="img"
        aria-label={`Barcode for ${studentId}`}
      >
        {bars
          .filter((b) => b.isBar)
          .map((b, idx) => (
            <rect
              key={idx}
              x={b.x}
              y={2}
              width={b.w}
              height={40}
              fill="#0f172a"
            />
          ))}
      </svg>
      <span className="mt-1 font-mono text-xs font-extrabold tracking-[0.22em] text-blue-700">
        {studentId}
      </span>
    </div>
  );
}
