"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Video,
  CreditCard,
  FileText,
  PackageCheck,
  Bot,
  User,
  Info,
  HelpCircle,
  LogOut,
  GraduationCap,
  BookOpen,
} from "lucide-react";

const STUDENT_NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/courses", label: "Courses & Bundles", icon: BookOpen },
  { href: "/dashboard/classes", label: "Live & Recorded", icon: Video },
  { href: "/dashboard/payments", label: "Payments & Slips", icon: CreditCard },
  { href: "/dashboard/exams", label: "Exam Portal", icon: FileText },
  { href: "/dashboard/tracking", label: "Courier & SL Post", icon: PackageCheck },
  { href: "/dashboard/ai-tutor", label: "24/7 AI Tutor", icon: Bot },
  { href: "/dashboard/profile", label: "My Profile", icon: User },
  { href: "/about", label: "About Academy", icon: Info },
  { href: "/help", label: "Help Center", icon: HelpCircle },
];

export function StudentShell({
  children,
  studentName,
  studentId,
}: {
  children: React.ReactNode;
  studentName?: string;
  studentId?: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Sidebar */}
      <aside className="border-b border-slate-200 bg-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">Thineth Academy</div>
              <div className="text-[11px] font-medium text-slate-500">
                ID: {studentId || "------"}
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
          {STUDENT_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}

          <button
            onClick={handleLogout}
            className="flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 lg:mt-4"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1">
        <header className="hidden border-b border-slate-200 bg-white px-8 py-4 lg:flex lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-500">Student Learning Portal</h2>
            <p className="text-base font-bold text-slate-900">
              Welcome back, {studentName || "Student"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {studentId && (
              <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold tracking-wider text-blue-700">
                Student ID: {studentId}
              </span>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
