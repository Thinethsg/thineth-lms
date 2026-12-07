"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Layers,
  UserCheck,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { StudentShell } from "@/components/StudentShell";

interface CourseItem {
  id: string;
  title: string;
  subtitle: string | null;
  description: string;
  instructor: string;
  monthLabel: string;
  feeLkr: number;
  isBundle: boolean;
  bundleItems: string;
}

interface EnrollmentItem {
  courseId: string;
  validUntil: string;
}

export default function StudentCoursesPage() {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentItem[]>([]);
  const [studentInfo, setStudentInfo] = useState<{
    fullName: string;
    studentId: string | null;
  }>({ fullName: "", studentId: null });
  const [filter, setFilter] = useState<"ALL" | "SUBJECTS" | "BUNDLES" | "FREE">("ALL");
  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function loadCatalog() {
    const res = await fetch("/api/courses");
    if (res.ok) {
      const data = await res.json();
      setCourses(data.courses || []);
      setEnrollments(data.enrollments || []);
      if (data.student) setStudentInfo(data.student);
    }
  }

  useEffect(() => {
    loadCatalog();
  }, []);

  async function handleFreeEnroll(courseId: string) {
    setEnrollingId(courseId);
    setMessage(null);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, gateway: "FREE" }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message || "Enrolled successfully!");
        await loadCatalog();
      }
    } finally {
      setEnrollingId(null);
    }
  }

  const enrolledIds = new Set(enrollments.map((e) => e.courseId));

  const filtered = courses.filter((c) => {
    if (filter === "BUNDLES") return c.isBundle;
    if (filter === "SUBJECTS") return !c.isBundle;
    if (filter === "FREE") return c.feeLkr === 0;
    return true;
  });

  return (
    <StudentShell
      studentName={studentInfo.fullName}
      studentId={studentInfo.studentId}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              All Courses, Subjects &amp; Bundle Courses
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Browse individual subjects and multi-subject bundle packages with instructor details.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "ALL", label: "All" },
                { id: "SUBJECTS", label: "Subjects" },
                { id: "BUNDLES", label: "Bundle Courses" },
                { id: "FREE", label: "Free Courses" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  filter === f.id
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {message && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            {message}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No courses found in this category.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => {
              const isEnrolled = enrolledIds.has(course.id);
              let includedSubjects: string[] = [];
              try {
                includedSubjects = JSON.parse(course.bundleItems || "[]");
              } catch {
                includedSubjects = [];
              }

              return (
                <div
                  key={course.id}
                  className={`flex flex-col justify-between rounded-2xl border p-6 shadow-sm transition ${
                    course.isBundle
                      ? "border-indigo-200 bg-gradient-to-b from-indigo-50/40 to-white"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-blue-100 px-3 py-0.5 text-[11px] font-bold text-blue-700">
                        {course.monthLabel}
                      </span>
                      {course.isBundle ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                          <Layers className="h-3 w-3" />
                          BUNDLE COURSE
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                          <BookOpen className="h-3 w-3" />
                          Subject
                        </span>
                      )}
                    </div>

                    <h2 className="mt-3 text-lg font-bold text-slate-900">
                      {course.title}
                    </h2>
                    {course.subtitle && (
                      <p className="text-xs font-medium text-slate-500">{course.subtitle}</p>
                    )}

                    <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                      <UserCheck className="h-4 w-4 text-blue-600" />
                      Instructor: {course.instructor || "A.G. Thineth Thathsara"}
                    </div>

                    {course.description && (
                      <p className="mt-3 text-xs leading-relaxed text-slate-600">
                        {course.description}
                      </p>
                    )}

                    {course.isBundle && includedSubjects.length > 0 && (
                      <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3">
                        <div className="flex items-center gap-1 text-[11px] font-bold uppercase text-indigo-800">
                          <Sparkles className="h-3 w-3" />
                          Included in Bundle:
                        </div>
                        <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                          {includedSubjects.map((item, idx) => (
                            <li key={idx} className="flex items-center gap-1.5">
                              <CheckCircle2 className="h-3 w-3 shrink-0 text-indigo-600" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    {course.feeLkr === 0 ? (
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-700">
                        FREE COURSE
                      </span>
                    ) : (
                      <span className="text-base font-extrabold text-slate-900">
                        LKR {course.feeLkr.toLocaleString()}
                      </span>
                    )}

                    {isEnrolled ? (
                      <Link
                        href="/dashboard/classes"
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Enrolled • Open
                      </Link>
                    ) : course.feeLkr === 0 ? (
                      <button
                        onClick={() => handleFreeEnroll(course.id)}
                        disabled={enrollingId === course.id}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {enrollingId === course.id ? "Enrolling..." : "Enroll Free"}
                      </button>
                    ) : (
                      <Link
                        href={`/dashboard/payments?courseId=${encodeURIComponent(course.id)}`}
                        className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                      >
                        Enroll / Pay
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </StudentShell>
  );
}
