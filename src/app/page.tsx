import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bot,
  CreditCard,
  FileCheck2,
  GraduationCap,
  PackageCheck,
  ShieldCheck,
  Video,
} from "lucide-react";
import { PublicNavbar } from "@/components/Navbar";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const courses = await prisma.course.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
  });

  const features = [
    {
      icon: ShieldCheck,
      title: "Verified 6-Digit Student ID",
      desc: "Instant 6-digit numeric Student ID upon registration with NIC & clear photo verification.",
    },
    {
      icon: Video,
      title: "Live Zoom & HD Recordings",
      desc: "One-click Zoom join with auto attendance tracking plus categorized recorded lessons & notes.",
    },
    {
      icon: CreditCard,
      title: "Card & Sri Lankan Bank Slips",
      desc: "Pay online by card or upload bank slips from BOC, People's, Commercial, HNB, Sampath & all SL banks.",
    },
    {
      icon: FileCheck2,
      title: "Timed Exams & Script Upload",
      desc: "Live countdown exams supporting online MCQs and handwritten answer script uploads.",
    },
    {
      icon: PackageCheck,
      title: "SL Post & Courier Tracking",
      desc: "Track your printed study packs and tutes across SL Post Speed Post, Prompt Xpress, Domex & more.",
    },
    {
      icon: Bot,
      title: "24/7 AI Tutor Assistant",
      desc: "Get instant lesson Q&A, concise topic summaries, and practice questions anytime.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50/70 to-indigo-50/50">
      <PublicNavbar />

      {/* Bloom Blue Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 py-20 text-white shadow-lg shadow-blue-900/15">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold text-blue-200">
              <Award className="h-4 w-4" />
              Official Learning Portal — A.G. Thineth Thathsara
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Master Technology &amp; Design with Structured Mentorship
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-300">
              Join live Zoom classes, access categorized HD recordings, submit timed exams, pay
              via Sri Lankan banks or card, and track your printed study packs delivered right to
              your doorstep.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-700 shadow-lg shadow-blue-950/20 transition hover:bg-blue-50"
              >
                Create Student Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-blue-300/40 bg-blue-600/30 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-blue-600/50"
              >
                Sign In with 6-Digit ID
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Everything You Need in One Student Portal
          </h2>
          <p className="mt-2 text-slate-600">
            Built specifically for Sri Lankan students with seamless verification, payments, and delivery tracking.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-md"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Active Courses */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Active Monthly Cohorts</h2>
              <p className="mt-1 text-sm text-slate-600">
                Register to receive your 6-digit Student ID and enroll in any cohort.
              </p>
            </div>
            <Link
              href="/register"
              className="text-sm font-semibold text-blue-600 hover:underline"
            >
              Register to Enroll →
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {courses.map((course) => {
              let bundleSubjects: string[] = [];
              try {
                bundleSubjects = JSON.parse(course.bundleItems || "[]");
              } catch {
                bundleSubjects = [];
              }
              return (
              <div
                key={course.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                      {course.monthLabel}
                    </span>
                    {course.isBundle && (
                      <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
                        BUNDLE COURSE
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-slate-900">{course.title}</h3>
                  {course.subtitle && (
                    <p className="text-xs font-medium text-slate-500">{course.subtitle}</p>
                  )}
                  <p className="mt-1.5 text-xs font-semibold text-slate-700">
                    Instructor: {course.instructor || "A.G. Thineth Thathsara"}
                  </p>
                  <p className="mt-3 text-sm text-slate-600">{course.description}</p>
                  {course.isBundle && bundleSubjects.length > 0 && (
                    <p className="mt-2 text-xs font-medium text-indigo-700">
                      Includes: {bundleSubjects.join(", ")}
                    </p>
                  )}
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
                  {course.feeLkr === 0 ? (
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-700">
                      FREE COURSE
                    </span>
                  ) : (
                    <span className="text-lg font-bold text-slate-900">
                      LKR {course.feeLkr.toLocaleString()}
                    </span>
                  )}
                  <Link
                    href="/register"
                    className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-600"
                  >
                    Join Class
                  </Link>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-blue-100 bg-white/80 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <GraduationCap className="h-4 w-4 text-blue-600" />
            A.G. Thineth Thathsara Academy
          </div>
          <div className="flex items-center gap-6">
            <Link href="/notices" className="hover:text-blue-700">
              Notices
            </Link>
            <Link href="/about" className="hover:text-blue-700">
              About
            </Link>
            <Link href="/help" className="hover:text-blue-700">
              Help Center
            </Link>
            <Link href="/login" className="hover:text-blue-700">
              Student Login
            </Link>
            <Link href="/teacher-login" className="hover:text-blue-700">
              Teacher Portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
