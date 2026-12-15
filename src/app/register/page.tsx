"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Upload,
  ShieldCheck,
  Mail,
  ArrowRight,
  UserCheck,
} from "lucide-react";
import { PublicNavbar } from "@/components/Navbar";

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    nicNumber: "",
    address: "",
  });

  const [profilePhoto, setProfilePhoto] = useState<File | null>(null);
  const [nicFront, setNicFront] = useState<File | null>(null);
  const [nicBack, setNicBack] = useState<File | null>(null);

  const [googleVerified, setGoogleVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    studentId: string;
    academyEmail: string;
    email: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const gErr = params.get("google_error");
    if (gErr === "missing_config") {
      setError(
        "Google Verification is not configured yet on the server. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Vercel Environment Variables."
      );
    } else if (gErr) {
      setError("Google verification was cancelled or failed. Please try again.");
    }

    fetch("/api/auth/google/status")
      .then((r) => r.json())
      .then((d) => {
        if (d.verified && d.email) {
          setGoogleVerified(true);
          setForm((prev) => ({
            ...prev,
            email: d.email,
            fullName: prev.fullName || d.name || "",
          }));
        }
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!googleVerified) {
      setError("Please verify your Google Account first using the 'Verify with Google' button.");
      return;
    }

    if (!profilePhoto || !nicFront || !nicBack) {
      setError("Please upload your Clear Profile Photo, NIC Front Photo, and NIC Back Photo.");
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("fullName", form.fullName);
      fd.append("email", form.email);
      fd.append("password", form.password);
      fd.append("phone", form.phone);
      fd.append("nicNumber", form.nicNumber);
      fd.append("address", form.address);
      fd.append("profilePhoto", profilePhoto);
      fd.append("nicFront", nicFront);
      fd.append("nicBack", nicBack);

      const res = await fetch("/api/auth/register", {
        method: "POST",
        body: fd,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
      } else {
        setSuccessData({
          studentId: data.studentId,
          academyEmail: data.academyEmail || `${data.studentId}@thinetheduacademy.lk`,
          email: data.email,
          message: data.message,
        });
      }
    } catch {
      setError("Network error while registering. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50/70 to-indigo-50/50">
      <PublicNavbar />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {successData ? (
          <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-slate-900">
              Account Created — Pending Verification / Active
            </h1>
            <p className="mt-2 text-sm text-slate-600">{successData.message}</p>

            <div className="mx-auto mt-6 max-w-sm rounded-xl border border-blue-200 bg-blue-50 p-5">
              <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
                <Mail className="h-4 w-4" />
                Check Your Email ({successData.email})
              </div>
              <p className="mt-2 text-xs text-slate-600">
                Your unique 6-digit Student ID &amp; Academy Email:
              </p>
              <div className="mt-2 text-3xl font-extrabold tracking-widest text-blue-700">
                {successData.studentId}
              </div>
              <div className="mt-2 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-blue-800">
                Academy Email: {successData.academyEmail}
              </div>
            </div>

            <div className="mt-8 flex justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Proceed to Student Sign In
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 border-b border-slate-100 pb-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <UserCheck className="h-3.5 w-3.5" />
                Student Registration &amp; Google Verification Portal
              </div>
              <h1 className="mt-3 text-2xl font-bold text-slate-900">
                Create Your Student Account
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Verify your Google account, complete all fields, and upload your clear photo &amp; Sri Lankan NIC images to receive your unique 6-digit Student ID.
              </p>
            </div>

            {error && (
              <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                {error}
              </div>
            )}

            {/* Google Account Verification Step */}
            <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    <ShieldCheck className="h-4 w-4 text-blue-600" />
                    Step 1: Google Account Verification *
                  </h2>
                  <p className="text-xs text-slate-600">
                    {googleVerified
                      ? `Verified Google Email: ${form.email}`
                      : "Verify your Gmail / Google account before submitting registration."}
                  </p>
                </div>

                {googleVerified ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3.5 py-2 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Google Verified
                  </span>
                ) : (
                  <a
                    href="/api/auth/google/start"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 shadow-sm transition hover:bg-slate-50"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    Verify with Google
                  </a>
                )}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="e.g., Kasun Perera"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Google-Verified Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    readOnly={googleVerified}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Click 'Verify with Google' above"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${
                      googleVerified
                        ? "border-emerald-300 bg-emerald-50/50 font-semibold text-emerald-900"
                        : "border-slate-300 focus:border-blue-500"
                    }`}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Password (min 6 chars) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+94 77 123 4567"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Sri Lankan NIC Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nicNumber}
                    onChange={(e) => setForm({ ...form, nicNumber: e.target.value })}
                    placeholder="200245678912 or 981234567V"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Residential Address (For Study Pack Delivery) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="No. 42, Temple Road, Kandy"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Photo Uploads */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <ShieldCheck className="h-4 w-4 text-blue-600" />
                  Identity &amp; Photo Verification Uploads
                </h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center hover:border-blue-400">
                    <Upload className="h-5 w-5 text-blue-600" />
                    <span className="mt-2 text-xs font-semibold text-slate-700">
                      Clear Profile Photo *
                    </span>
                    <span className="mt-1 truncate max-w-full text-[11px] text-slate-500">
                      {profilePhoto ? profilePhoto.name : "JPG / PNG"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setProfilePhoto(e.target.files?.[0] || null)}
                    />
                  </label>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center hover:border-blue-400">
                    <Upload className="h-5 w-5 text-blue-600" />
                    <span className="mt-2 text-xs font-semibold text-slate-700">
                      NIC Front Photo *
                    </span>
                    <span className="mt-1 truncate max-w-full text-[11px] text-slate-500">
                      {nicFront ? nicFront.name : "JPG / PNG / PDF"}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={(e) => setNicFront(e.target.files?.[0] || null)}
                    />
                  </label>

                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center hover:border-blue-400">
                    <Upload className="h-5 w-5 text-blue-600" />
                    <span className="mt-2 text-xs font-semibold text-slate-700">
                      NIC Back Photo *
                    </span>
                    <span className="mt-1 truncate max-w-full text-[11px] text-slate-500">
                      {nicBack ? nicBack.name : "JPG / PNG / PDF"}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={(e) => setNicBack(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !googleVerified}
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-500/25 transition hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50"
              >
                {loading
                  ? "Creating Account & Generating Student ID..."
                  : "Complete Registration & Generate 6-Digit Student ID"}
              </button>

              <p className="text-center text-xs text-slate-500">
                Already have your 6-digit Student ID?{" "}
                <Link href="/login" className="font-semibold text-blue-600 hover:underline">
                  Sign in here
                </Link>
              </p>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
