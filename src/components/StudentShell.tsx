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
  Megaphone,
} from "lucide-react";
import { HelpChatBot } from "@/components/HelpChatBot";

const STUDENT_NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/courses", label: "Courses & Bundles", icon: BookOpen },
  { href: "/dashboard/classes", label: "Live & Recorded", icon: Video },
  { href: "/dashboard/notices", label: "Notice Board", icon: Megaphone },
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50/70 to-indigo-50/50 lg:flex">
      {/* Bloom Blue Sidebar */}
      <aside className="border-b border-blue-100 bg-white/95 shadow-sm shadow-blue-500/5 backdrop-blur-md lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-blue-100 px-5 py-4">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/30">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">Thineth Academy</div>
              <div className="text-[11px] font-semibold text-blue-600">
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
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-500/25"
                    : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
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
        <header className="hidden border-b border-blue-100 bg-white/80 px-8 py-4 backdrop-blur-md lg:flex lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Student Learning Portal
            </h2>
            <p className="text-base font-bold text-slate-900">
              Welcome back, {studentName || "Student"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {studentId && (
              <span className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-bold tracking-wider text-blue-700">
                Student ID: {studentId}
              </span>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <HelpChatBot defaultName={studentName} />
    </div>
  );
}
