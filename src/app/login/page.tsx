"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, KeyRound, HelpCircle, GraduationCap } from "lucide-react";
import { PublicNavbar } from "@/components/Navbar";

export default function StudentLoginPage() {
  const router = useRouter();
  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Recovery modal state
  const [showRecover, setShowRecover] = useState(false);
  const [recoverEmail, setRecoverEmail] = useState("");
  const [recoverNic, setRecoverNic] = useState("");
  const [recoverNewPassword, setRecoverNewPassword] = useState("");
  const [recoverMsg, setRecoverMsg] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          loginType: "student",
          studentId,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        router.push(data.redirectTo || "/dashboard");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRecover(e: React.FormEvent) {
    e.preventDefault();
    setRecoverMsg(null);
    const res = await fetch("/api/auth/recover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: recoverEmail,
        nicNumber: recoverNic,
        newPassword: recoverNewPassword || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setRecoverMsg(`Error: ${data.error}`);
    } else {
      setRecoverMsg(
        `${data.message} (Student ID: ${data.studentIdPreview})`
      );
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />

      <main className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="mb-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h1 className="mt-3 text-2xl font-bold text-slate-900">
              Student Sign In
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Enter your 6-digit Student ID and password
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                6-Digit Student ID
              </label>
              <input
                type="text"
                required
                maxLength={6}
                pattern="\d{6}"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value.replace(/\D/g, ""))}
                placeholder="e.g., 482910"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold tracking-widest text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {loading ? "Signing In..." : "Sign In to Student Portal"}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => setShowRecover(!showRecover)}
              className="flex items-center gap-1 font-semibold text-blue-600 hover:underline"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Forgot Student ID / Password?
            </button>
            <Link
              href="/register"
              className="font-semibold text-slate-600 hover:text-slate-900"
            >
              Create Account →
            </Link>
          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
            Demo Student: ID <strong className="text-slate-800">482910</strong> / Password{" "}
            <strong className="text-slate-800">Student@2026</strong>
          </div>
        </div>

        {showRecover && (
          <div className="mt-6 rounded-2xl border border-blue-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <KeyRound className="h-4 w-4 text-blue-600" />
              Recover Student ID or Reset Password
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Enter your registered Email and Sri Lankan NIC Number.
            </p>
            {recoverMsg && (
              <div className="mt-3 rounded-lg bg-blue-50 p-3 text-xs font-medium text-blue-800">
                {recoverMsg}
              </div>
            )}
            <form onSubmit={handleRecover} className="mt-4 space-y-3">
              <input
                type="email"
                required
                value={recoverEmail}
                onChange={(e) => setRecoverEmail(e.target.value)}
                placeholder="Registered Email"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                value={recoverNic}
                onChange={(e) => setRecoverNic(e.target.value)}
                placeholder="Sri Lankan NIC Number"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
              />
              <input
                type="password"
                value={recoverNewPassword}
                onChange={(e) => setRecoverNewPassword(e.target.value)}
                placeholder="New Password (optional)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Recover Student ID / Reset Password
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
