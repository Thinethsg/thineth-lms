"use client";

import { useEffect, useState } from "react";
import { Timer, Upload, Award, CheckCircle2, FileText, Download } from "lucide-react";
import { StudentShell } from "@/components/StudentShell";

interface ExamQuestion {
  id: string;
  question: string;
  options: string[];
}

interface ExamItem {
  id: string;
  title: string;
  description: string | null;
  course: { title: string; monthLabel: string };
  startsAt: string;
  endsAt: string;
  durationMinutes: number;
  totalMarks: number;
  allowDocumentUpload: boolean;
  questionPaperUrl: string | null;
  questions: ExamQuestion[];
  submission: {
    id: string;
    score: number | null;
    rank: number | null;
    grade: string | null;
    remarks: string | null;
    status: string;
    submittedAt: string;
    documentUrl: string | null;
    feedbackFileUrl: string | null;
  } | null;
}

export default function ExamPortalPage() {
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [activeExam, setActiveExam] = useState<ExamItem | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [docFile, setDocFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadExams() {
    const res = await fetch("/api/exams");
    if (res.ok) {
      const data = await res.json();
      setExams(data.exams || []);
    }
  }

  useEffect(() => {
    loadExams();
  }, []);

  useEffect(() => {
    if (!activeExam || secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeExam, secondsLeft]);

  function startExam(exam: ExamItem) {
    setActiveExam(exam);
    setAnswers({});
    setDocFile(null);
    setMsg(null);
    setSecondsLeft(exam.durationMinutes * 60);
  }

  async function handleSubmitExam(e: React.FormEvent) {
    e.preventDefault();
    if (!activeExam) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("answersJson", JSON.stringify(answers));
      if (docFile) fd.append("document", docFile);

      const res = await fetch(`/api/exams/${activeExam.id}/submit`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (res.ok) {
        setMsg(data.message);
        setActiveExam(null);
        await loadExams();
      } else {
        setMsg(data.error || "Submission failed.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <StudentShell>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Exam Portal — Live Timer &amp; Results
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Complete online MCQs, upload handwritten answer scripts before the countdown ends, and view graded reports.
          </p>
        </div>

        {msg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            {msg}
          </div>
        )}

        {/* Active Timed Exam Workspace */}
        {activeExam && (
          <div className="rounded-2xl border-2 border-blue-500 bg-white p-6 shadow-md">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <span className="text-xs font-bold uppercase text-blue-600">
                  {activeExam.course.title}
                </span>
                <h2 className="text-xl font-bold text-slate-900">{activeExam.title}</h2>
              </div>

              <div
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-lg font-extrabold ${
                  secondsLeft < 300
                    ? "bg-rose-100 text-rose-700"
                    : "bg-blue-50 text-blue-700"
                }`}
              >
                <Timer className="h-5 w-5" />
                {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
              </div>
            </div>

            <form onSubmit={handleSubmitExam} className="space-y-6">
              {activeExam.questionPaperUrl && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
                  <div>
                    <div className="text-sm font-bold text-blue-900">
                      Exam Question Paper Available
                    </div>
                    <p className="text-xs text-blue-700">
                      Open or download the question paper before uploading your answer script.
                    </p>
                  </div>
                  <a
                    href={activeExam.questionPaperUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    <Download className="h-4 w-4" />
                    View / Download Question Paper
                  </a>
                </div>
              )}

              {activeExam.questions.map((q, idx) => (
                <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-bold text-slate-900">
                    {idx + 1}. {q.question}
                  </p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => (
                      <label
                        key={optIdx}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                          answers[q.id] === optIdx
                            ? "border-blue-600 bg-blue-50 text-blue-900"
                            : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          checked={answers[q.id] === optIdx}
                          onChange={() => setAnswers({ ...answers, [q.id]: optIdx })}
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              ))}

              {activeExam.allowDocumentUpload && (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5">
                  <label className="flex cursor-pointer flex-col items-center text-center">
                    <Upload className="h-6 w-6 text-blue-600" />
                    <span className="mt-2 text-sm font-bold text-slate-800">
                      Upload Completed Answer Script (PDF / JPG / PNG)
                    </span>
                    <span className="mt-1 text-xs text-slate-500">
                      {docFile ? docFile.name : "Attach scanned/photographed written answers before timer ends"}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      className="hidden"
                      onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              )}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveExam(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || secondsLeft === 0}
                  className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting ? "Submitting..." : "Submit Exam Now"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Available Exams */}
        <section className="grid gap-4 md:grid-cols-2">
          {exams.map((exam) => {
            const now = Date.now();
            const isOpen =
              now >= new Date(exam.startsAt).getTime() &&
              now <= new Date(exam.endsAt).getTime();

            return (
              <div
                key={exam.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
                    {exam.course.title}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-slate-900">{exam.title}</h3>
                  {exam.description && (
                    <p className="mt-1 text-xs text-slate-600">{exam.description}</p>
                  )}
                  <p className="mt-3 text-xs text-slate-500">
                    Duration: <strong>{exam.durationMinutes} mins</strong> • Total Marks:{" "}
                    <strong>{exam.totalMarks}</strong>
                  </p>
                  {exam.questionPaperUrl && (
                    <a
                      href={exam.questionPaperUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Question Paper Attached
                    </a>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  {exam.submission ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      {exam.submission.status === "GRADED"
                        ? `Graded: ${exam.submission.score}/${exam.totalMarks}`
                        : "Submitted — Awaiting Grading"}
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-slate-500">
                      {isOpen ? "Active Now" : "Closed"}
                    </span>
                  )}

                  {isOpen && !exam.submission && (
                    <button
                      onClick={() => startExam(exam)}
                      className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      Start Timed Exam
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        {/* Marks & Report Table */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
            <Award className="h-5 w-5 text-amber-500" />
            Marks &amp; Report Table
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                  <th className="pb-3 pr-4">Exam</th>
                  <th className="pb-3 pr-4">Marks</th>
                  <th className="pb-3 pr-4">Rank</th>
                  <th className="pb-3 pr-4">Grade</th>
                  <th className="pb-3 pr-4">Teacher Remarks</th>
                  <th className="pb-3">Script / Feedback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {exams
                  .filter((e) => e.submission)
                  .map((e) => (
                    <tr key={e.id}>
                      <td className="py-3 pr-4 font-semibold text-slate-900">{e.title}</td>
                      <td className="py-3 pr-4 font-bold text-blue-700">
                        {e.submission?.score !== null
                          ? `${e.submission?.score} / ${e.totalMarks}`
                          : "Pending"}
                      </td>
                      <td className="py-3 pr-4 text-slate-700">
                        {e.submission?.rank ? `#${e.submission.rank}` : "-"}
                      </td>
                      <td className="py-3 pr-4 font-bold text-slate-800">
                        {e.submission?.grade || "-"}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600">
                        {e.submission?.remarks || "Pending review"}
                      </td>
                      <td className="py-3 text-xs">
                        {e.submission?.documentUrl ? (
                          <a
                            href={e.submission.documentUrl}
                            target="_blank"
                            className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            View Script
                          </a>
                        ) : (
                          "-"
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </StudentShell>
  );
}
