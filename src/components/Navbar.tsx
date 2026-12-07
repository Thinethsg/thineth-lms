"use client";

import Link from "next/link";
import { GraduationCap, LogIn, UserPlus, HelpCircle, Info } from "lucide-react";

export function PublicNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-sm font-bold tracking-tight text-slate-900">
              A.G. Thineth Thathsara
            </span>
            <span className="block text-xs font-medium text-slate-500">
              Academy &amp; Student LMS
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/about"
            className="flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-blue-600"
          >
            <Info className="h-4 w-4" />
            About Academy
          </Link>
          <Link
            href="/help"
            className="flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-blue-600"
          >
            <HelpCircle className="h-4 w-4" />
            Help Center
          </Link>
          <Link
            href="/login"
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <LogIn className="h-4 w-4" />
            Student Sign In
          </Link>
          <Link
            href="/register"
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <UserPlus className="h-4 w-4" />
            Create Account
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/login"
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
          >
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}
