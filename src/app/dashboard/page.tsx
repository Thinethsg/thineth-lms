"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  BookOpen,
  Video,
  Award,
  Package,
  ExternalLink,
  CheckCircle2,
  Clock,
  Lock,
} from "lucide-react";
import { StudentShell } from "@/components/StudentShell";
import { ZoomCheckInModal } from "@/components/ZoomCheckInModal";
import { StudentBarcode } from "@/components/StudentBarcode";
import { getLiveSessionStatus } from "@/lib/liveStatus";

interface DashboardData {
  user: {
    studentId: string;
    academyEmail?: string | null;
    fullName: string;
    verificationStatus: string;
  };
  enrollments: Array<{
    id: string;
    validUntil: string;
    course: { id: string; title: string; monthLabel: string; subtitle: string | null };
  }>;
  upcomingClasses: Array<{
    id: string;
    title: string;
    topic: string | null;
    platform?: string;
    scheduledAt: string;
    durationMinutes: number;
    zoomUrl: string | null;
    youtubeUrl?: string | null;
    course: { title: string; monthLabel: string };
  }>;
  attendance: {
    attended: number;
    total: number;
    percentage: number;
  };
  examSubmissions: Array<{
    id: string;
    score: number | null;
    grade: string | null;
    remarks: string | null;
    status: string;
    submittedAt: string;
    exam: {
      title: string;
      totalMarks: number;
      startsAt: string;
      course: { title: string };
    };
  }>;
  deliveries: Array<{
    id: string;
    itemTitle: string;
    carrier: string;
    trackingNumber: string;
    status: string;
  }>;
}

function formatCountdown(isoDate: string): string {
  const diff = new Date(isoDate).getTime() - Date.now();
  if (diff <= 0) return "Live Now / Starting Soon";
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    return `Starts in ${days}d ${hours % 24}h`;
  }
  return `Starts in ${hours}h ${mins}m`;
}

export default function StudentDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [checkInClass, setCheckInClass] = useState<{
    id: string;
    title: string;
    scheduledAt: string;
    courseTitle: string;
    platform?: string;
  } | null>(null);

  async function refreshDashboard() {
    const updated = await fetch("/api/student/dashboard")
      .then((r) => r.json())
      .catch(() => null);
    if (updated) setData(updated);
  }

  useEffect(() => {
    refreshDashboard();
  }, []);

  const pct = data?.attendance.percentage ?? 0;
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  return (
    <StudentShell
      studentName={data?.user?.fullName}
      studentId={data?.user?.studentId}
    >
      <div className="space-y-6">
        {/* Digital Student ID & Barcode Card */}
        {data?.user?.studentId && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-white p-5 shadow-sm">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Official LMS Student Pass
              </div>
              <div className="mt-1 text-lg font-extrabold text-slate-900">
                {data.user.fullName} —{" "}
                <span className="text-blue-700">{data.user.studentId}</span>
              </div>
              <div className="mt-0.5 text-xs font-semibold text-slate-600">
                Academy Email:{" "}
                {data.user.academyEmail ||
                  `${data.user.studentId.toLowerCase()}@thinetheduacademy.lk`}
              </div>
            </div>
            <StudentBarcode studentId={data.user.studentId} />
          </div>
        )}

        {/* Verification Banner */}
        {data?.user?.verificationStatus === "PENDING" && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-sm text-amber-900">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-600" />
              <span>
                Your NIC &amp; profile photo verification is <strong>Pending Review</strong>. You can still enroll, upload bank slips, and access classes.
              </span>
            </div>
            <Link
              href="/dashboard/profile"
              className="text-xs font-bold underline hover:text-amber-700"
            >
              View Profile
            </Link>
          </div>
        )}

        {/* Top Grid: Upcoming Live Classes + Attendance Ring */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Upcoming Live Classes */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <CalendarClock className="h-5 w-5 text-blue-600" />
                Upcoming Live Zoom Classes
              </h2>
              <Link
                href="/dashboard/classes"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                All Classes &amp; Recordings →
              </Link>
            </div>

            {!data ? (
              <p className="text-sm text-slate-500">Loading schedule...</p>
            ) : data.upcomingClasses.length === 0 ? (
              <div className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600">
                No upcoming live classes found for your enrolled courses.{" "}
                <Link href="/dashboard/payments" className="font-semibold text-blue-600 underline">
                  Enroll in a course
                </Link>
                .
              </div>
            ) : (
              <div className="space-y-3">
                {data.upcomingClasses.map((cls) => {
                  const status = getLiveSessionStatus(
                    cls.scheduledAt,
                    cls.durationMinutes
                  );
                  return (
                  <div
                    key={cls.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/40 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-block rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                          {cls.course.title}
                        </span>
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            status.state === "LIVE"
                              ? "bg-emerald-100 text-emerald-700"
                              : status.state === "UNLOCKED_SOON"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {status.label}
                        </span>
                      </div>
                      <h3 className="mt-1 text-sm font-bold text-slate-900">{cls.title}</h3>
                      <p className="text-xs text-slate-500">
                        {new Date(cls.scheduledAt).toLocaleString()} •{" "}
                        <span className="font-semibold text-blue-700">
                          {status.helperText}
                        </span>
                      </p>
                    </div>
                    {status.unlocked ? (
                      <button
                        onClick={() =>
                          setCheckInClass({
                            id: cls.id,
                            title: cls.title,
                            scheduledAt: cls.scheduledAt,
                            courseTitle: cls.course.title,
                            platform: cls.platform,
                          })
                        }
                        className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition ${
                          cls.platform === "YOUTUBE"
                            ? "bg-rose-600 hover:bg-rose-700"
                            : "bg-blue-600 hover:bg-blue-700"
                        }`}
                      >
                        <Video className="h-4 w-4" />
                        {cls.platform === "YOUTUBE" ? "Watch YouTube Live" : "Join Classroom"}
                      </button>
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-500">
                        <Lock className="h-3.5 w-3.5" />
                        {status.state === "ENDED" ? "Ended" : "Locked (15m rule)"}
                      </span>
                    )}
                  </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Attendance Percentage Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">Attendance Percentage</h2>
            <p className="text-xs text-slate-500">Auto-calculated from Zoom class joins</p>

            <div className="my-6 flex items-center justify-center">
              <div className="relative flex h-28 w-28 items-center justify-center">
                <svg className="h-28 w-28 -rotate-90 transform">
                  <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    stroke="#e2e8f0"
                    strokeWidth="10"
                    fill="transparent"
                  />
                  <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    stroke="#2563eb"
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute text-xl font-extrabold text-slate-900">{pct}%</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-center text-xs text-slate-600">
                Attended <strong>{data?.attendance.attended ?? 0}</strong> of{" "}
                <strong>{data?.attendance.total ?? 0}</strong> scheduled classes
              </p>
            </div>
          </div>
        </div>

        {/* Paid / Enrolled Classes & Study Pack Summary */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <BookOpen className="h-5 w-5 text-emerald-600" />
                Paid / Enrolled Classes
              </h2>
              <Link
                href="/dashboard/payments"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                + Pay / Upload Slip
              </Link>
            </div>

            {data?.enrollments.length === 0 ? (
              <p className="text-sm text-slate-500">No active enrollments yet.</p>
            ) : (
              <div className="space-y-3">
                {data?.enrollments.map((enr) => (
                  <div
                    key={enr.id}
                    className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span className="text-sm font-bold text-slate-900">
                          {enr.course.title}
                        </span>
                      </div>
                      <p className="mt-0.5 pl-6 text-xs text-slate-600">
                        {enr.course.monthLabel} • Active until{" "}
                        {new Date(enr.validUntil).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      ACTIVE
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Latest Study Pack Delivery */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Package className="h-5 w-5 text-indigo-600" />
                Study Pack &amp; Courier Tracking
              </h2>
              <Link
                href="/dashboard/tracking"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Track All →
              </Link>
            </div>

            {data?.deliveries.length === 0 ? (
              <p className="text-sm text-slate-500">No dispatches recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {data?.deliveries.slice(0, 2).map((d) => (
                  <div
                    key={d.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">{d.itemTitle}</span>
                      <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                        {d.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Carrier: <strong>{d.carrier.replace(/_/g, " ")}</strong> • Tracking:{" "}
                      <code>{d.trackingNumber}</code>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Exam Report Table */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Award className="h-5 w-5 text-amber-500" />
              Exam Report Table
            </h2>
            <Link
              href="/dashboard/exams"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Go to Exam Portal →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                  <th className="pb-3 pr-4">Exam Name</th>
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Score</th>
                  <th className="pb-3 pr-4">Grade</th>
                  <th className="pb-3">Teacher Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {!data || data.examSubmissions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      No exam submissions yet.
                    </td>
                  </tr>
                ) : (
                  data.examSubmissions.map((sub) => (
                    <tr key={sub.id}>
                      <td className="py-3 pr-4 font-semibold text-slate-900">
                        {sub.exam.title}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-500">
                        {new Date(sub.submittedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 pr-4 font-bold text-blue-700">
                        {sub.score !== null
                          ? `${sub.score} / ${sub.exam.totalMarks}`
                          : "Pending"}
                      </td>
                      <td className="py-3 pr-4">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800">
                          {sub.grade || "-"}
                        </span>
                      </td>
                      <td className="py-3 text-xs text-slate-600">
                        {sub.remarks || "Awaiting teacher review"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {checkInClass && (
        <ZoomCheckInModal
          liveClass={checkInClass}
          defaultName={data?.user?.fullName}
          defaultStudentId={data?.user?.studentId}
          onClose={() => setCheckInClass(null)}
          onJoined={(res) => {
            refreshDashboard();
            if (res?.platform === "YOUTUBE" && res.youtubeUrl) {
              window.open(res.youtubeUrl, "_blank", "noopener,noreferrer");
            }
          }}
        />
      )}
    </StudentShell>
  );
}
