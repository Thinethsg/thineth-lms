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
import { getLmsConfig } from "@/lib/lmsConfig";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [courses, config] = await Promise.all([
    prisma.course.findMany({
      where: { isActive: true },
      orderBy: [{ isBundle: "desc" }, { createdAt: "asc" }],
    }),
    getLmsConfig(),
  ]);

  const features = [
    {
      icon: ShieldCheck,
      title: "Official Student ID & Barcode",
      desc: "Instant TGL Student ID and scannable Barcode upon registration with NIC & photo verification.",
    },
    {
      icon: Video,
      title: "Web Classroom & HD Recordings",
      desc: "Browser-only live classroom with automated attendance plus watermarked HD lesson recordings.",
    },
    {
      icon: CreditCard,
      title: "Card & Sri Lankan Bank Slips",
      desc: "Pay online by card or upload bank slips from BOC, People's, Commercial, HNB, Sampath & all SL banks.",
    },
    {
      icon: FileCheck2,
      title: "Timed Exams & Question Papers",
      desc: "Live countdown exams supporting online MCQs, question papers, and answer script uploads.",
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50/70 to-blue-100/40">
      <PublicNavbar />

      {/* Animated Bloom Blue Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-sky-600 py-20 text-white shadow-xl shadow-blue-900/15">
        <div className="animate-float-slow pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky-300/20 blur-3xl" />
        <div className="animate-float-slow pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="animate-fade-up max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1 text-xs font-semibold text-blue-50 backdrop-blur-sm">
              <Award className="h-4 w-4" />
              {config.heroBadge}
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              {config.heroTitle}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-blue-100">
              {config.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-700 shadow-lg shadow-blue-950/20 transition hover:-translate-y-0.5 hover:bg-blue-50"
              >
                Create Student Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-blue-200/40 bg-blue-800/40 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-blue-800/60"
              >
                Sign In with Student ID
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Features (Admin Toggleable) */}
      {config.showFeaturesSection && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="animate-fade-up mb-10 text-center">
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
                  className="animate-fade-up rounded-2xl border border-blue-100 bg-white p-6 shadow-sm shadow-blue-500/5 transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md hover:shadow-blue-500/10"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-sky-500 text-white shadow-sm shadow-blue-500/25">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Admin-Added Custom Homepage Sections */}
      {config.customSections.length > 0 && (
        <section className="mx-auto max-w-7xl space-y-6 px-4 pb-12 sm:px-6">
          {config.customSections.map((sec) => (
            <div
              key={sec.id}
              className="animate-fade-up rounded-2xl border border-blue-200 bg-white p-8 shadow-sm shadow-blue-500/5"
            >
              <h2 className="text-xl font-bold text-slate-900">{sec.title}</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {sec.body}
              </p>
            </div>
          ))}
        </section>
      )}

      {/* Active Courses (Admin Toggleable) */}
      {config.showCoursesSection && (
        <section className="border-t border-blue-100 bg-white/90 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Active Monthly Cohorts</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Register to receive your official Student ID and enroll in any subject or bundle.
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
                    className="animate-fade-up flex flex-col justify-between rounded-2xl border border-blue-100 bg-blue-50/40 p-6 transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-md"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                          {course.monthLabel}
                        </span>
                        {course.isBundle && (
                          <span className="inline-block rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-blue-800">
                            BUNDLE COURSE
                          </span>
                        )}
                      </div>
                      <h3 className="mt-3 text-lg font-bold text-slate-900">{course.title}</h3>
                      {course.subtitle && (
                        <p className="text-xs font-medium text-slate-500">{course.subtitle}</p>
                      )}
                      <p className="mt-1.5 text-xs font-semibold text-blue-700">
                        Instructor: {course.instructor || "A.G. Thineth Thathsara"}
                      </p>
                      <p className="mt-3 text-sm text-slate-600">{course.description}</p>
                      {course.isBundle && bundleSubjects.length > 0 && (
                        <p className="mt-2 text-xs font-medium text-blue-800">
                          Includes: {bundleSubjects.join(", ")}
                        </p>
                      )}
                    </div>
                    <div className="mt-6 flex items-center justify-between border-t border-blue-100 pt-4">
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
                        className="rounded-lg bg-gradient-to-r from-blue-600 to-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:from-blue-700 hover:to-sky-700"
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
      )}

      {/* Footer */}
      <footer className="border-t border-blue-100 bg-white/85 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <GraduationCap className="h-4 w-4 text-blue-600" />
            {config.brandName}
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
