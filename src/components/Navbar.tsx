"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GraduationCap, LogIn, UserPlus, HelpCircle, Info, Megaphone } from "lucide-react";

export function PublicNavbar() {
  const [brandName, setBrandName] = useState("Thineth Gamage Academy");
  const [brandTagline, setBrandTagline] = useState("Academy & Student LMS");
  const [showNotices, setShowNotices] = useState(true);

  useEffect(() => {
    fetch("/api/lms-config")
      .then((r) => r.json())
      .then((d) => {
        if (d.config) {
          setBrandName(d.config.brandName || "Thineth Gamage Academy");
          setBrandTagline(d.config.brandTagline || "Academy & Student LMS");
          setShowNotices(d.config.showNoticesLink !== false);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-blue-100 bg-white/90 shadow-sm shadow-blue-500/5 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-blue-600 to-sky-500 text-white shadow-md shadow-blue-500/30">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-sm font-bold tracking-tight text-slate-900">
              {brandName}
            </span>
            <span className="block text-xs font-medium text-blue-600">
              {brandTagline}
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 md:flex">
          {showNotices && (
            <Link
              href="/notices"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              <Megaphone className="h-4 w-4 text-blue-500" />
              Notices
            </Link>
          )}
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
            className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/50 px-3.5 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
          >
            <LogIn className="h-4 w-4" />
            Student Sign In
          </Link>
          <Link
            href="/register"
            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition hover:from-blue-700 hover:to-indigo-700"
          >
            <UserPlus className="h-4 w-4" />
            Create Account
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/notices"
            className="rounded-lg border border-blue-200 px-2.5 py-1.5 text-xs font-semibold text-blue-700"
          >
            Notices
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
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
